import {Skeleton, LoadingStatus} from '../../design-system/components/Skeleton';
import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { designTokens as t } from '../../design-system/tokens/designTokens';
import { Button } from '../../design-system/components/Button';
import { Copy, Stack } from '../storefrontStyles';
import { getRentalCalendar, type Selection } from '../api/publicApi';
import { usePublicRead } from '../usePublicRead';
import {
  formatCalendarDay, formatCalendarMonth, monthCalendarDays, mondayWeekday,
  pragueToday, shiftCalendarMonth,
} from '../../admin/calendar/calendarDates';

const Shell = styled(Stack)`
  inline-size: 100%;
  min-inline-size: 0;
`;
const Header = styled.div`
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr) 44px;
  align-items: center;
  gap: 8px;
  text-align: center;
`;
const Nav = styled.button`
  min-inline-size: 44px; min-block-size: 44px;
  border: 1px solid ${t.color.border.default};
  border-radius: ${t.radius[2]};
  background: ${t.color.bg.surface};
  color: ${t.color.text.primary};
  font: inherit;
  cursor: pointer;
  &:focus-visible { outline: 2px solid ${t.color.focus.ring}; outline-offset: 2px; }
  &:disabled { cursor: default; color: ${t.color.text.muted}; }
`;
const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 2px;
  text-align: center;
`;
const Day = styled.button<{ $selected: boolean; $range: boolean }>`
  min-block-size: 44px;
  padding: 0;
  border: 1px solid ${p => p.$selected ? t.color.action.primary.bg : t.color.border.subtle};
  border-radius: ${t.radius[1]};
  background: ${p => p.$selected ? t.color.action.primary.bg : p.$range ? t.primitive.color.brand[50] : t.color.bg.surface};
  color: ${p => p.$selected ? t.color.text.inverse : t.color.text.primary};
  font: inherit;
  cursor: pointer;
  &[aria-disabled='true'] {
    color: ${t.color.text.muted};
    background: ${t.color.bg.subtle};
    cursor: default;
  }
  &[data-unavailable='true'] { text-decoration: line-through; }
  &[data-conflict='true'] {
    color: ${t.primitive.status.danger.strong};
    background: ${t.primitive.status.danger.bg};
    border-color: ${t.primitive.status.danger.fg};
    font-weight: 600;
  }
  &:focus-visible { outline: 2px solid ${t.color.focus.ring}; outline-offset: 1px; z-index: 1; }
`;
const ConflictNotice = styled(Copy)`
  color: #E30000;
  font-size: 14px;
  font-weight: 500;
`;
export function RentalCalendar({ selection, selections, enabled, onChange }: {
  selections?: Selection[];
  selection: Selection;
  enabled: boolean;
  onChange: (startDate: string, endDate: string) => void;
}) {
  const today = pragueToday();
  const [month, setMonth] = useState(() => (selection.startDate || today).slice(0, 7));
  const [focused, setFocused] = useState('');
  const root = useRef<HTMLDivElement>(null);
  const choosingEnd = selection.rentalMode!=='studio' && Boolean(selection.startDate && !selection.endDate);
  const query = {
    productId: selection.productId, variantId: selection.variantId,
    rentalMode: selection.rentalMode, month,
    ...(selection.fulfillmentMethod?{fulfillmentMethod:selection.fulfillmentMethod}:{}),
    ...(choosingEnd ? { startDate: selection.startDate } : {}),
  };
  // A manually entered start can move forward beyond the visible month.
  const visibleMonth = choosingEnd && month < selection.startDate.slice(0, 7)
    ? selection.startDate.slice(0, 7) : month;
  query.month = visibleMonth;
  const queries = (selections ?? [selection]).map(item => ({
    ...query, productId: item.productId, variantId: item.variantId,
  }));
  const read = usePublicRead(enabled ? JSON.stringify(queries) : null, async signal => {
    const calendars = await Promise.all(queries.map(item => getRentalCalendar(item, signal)));
    return { ...calendars[0], days: calendars[0].days.map((day, index) => ({
      date: day.date, available: calendars.every(calendar => calendar.days[index].available),
    })) };
  });
  const reload = useRef(read.reload);
  reload.current = read.reload;
  useEffect(() => {
    const refresh = () => reload.current();
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, []);
  const dates = monthCalendarDays(visibleMonth);
  const conflicts = read.data?.days.filter(day => !day.available && selection.startDate && selection.endDate &&
    day.date >= selection.startDate && day.date <= selection.endDate) ?? [];
  const first = read.data?.days.find(day => day.available)?.date || dates[0];
  const tabDay = dates.includes(focused) ? focused : first;
  const move = (offset: number) => {
    setMonth(shiftCalendarMonth(visibleMonth, offset));
    setFocused('');
  };
  const prompt = !enabled ? 'Nejprve vyberte velikost a způsob pronájmu.'
    : choosingEnd ? 'Vyberte datum vrácení.'
    : selection.startDate && selection.endDate ? 'Termín je vybraný. Novým výběrem změníte začátek.'
    : 'Vyberte první den pronájmu.';
  return <Shell ref={root} aria-label="Kalendář dostupnosti">
    <Header>
      <Nav type="button" aria-label="Předchozí měsíc"
        disabled={visibleMonth <= (choosingEnd ? selection.startDate : today).slice(0, 7)}
        onClick={() => move(-1)}>‹</Nav>
      <strong>{formatCalendarMonth(visibleMonth)}</strong>
      <Nav type="button" aria-label="Následující měsíc"
        disabled={visibleMonth >= '9998-12'} onClick={() => move(1)}>›</Nav>
    </Header>
    {read.loading && <LoadingStatus>Načítání dostupných dnů…</LoadingStatus>}
    {!enabled || choosingEnd || !selection.startDate || !selection.endDate ? <Copy role="status">{prompt}</Copy> : null}
    {read.error ? <div role="alert">
      <Copy>Dostupné dny se nepodařilo načíst.</Copy>
      <Button variant="secondary" onClick={read.reload}>Načíst dostupné dny znovu</Button>
    </div> : null}
    <Grid role="group" aria-label={formatCalendarMonth(visibleMonth) + '. ' + prompt} aria-busy={read.loading}>
      {['Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne'].map(day => <span key={day} aria-hidden="true">{day}</span>)}
      {Array.from({length: mondayWeekday(dates[0])}, (_, index) => <span key={'empty-' + index} />)}
      {dates.map((date, index) => {
        const available = read.data?.days[index].available === true;
        const selected = date === selection.startDate || date === selection.endDate;
        const state = !read.data ? 'dostupnost není ověřena' : available ? 'dostupné' : 'nedostupné';
        return <Day key={date} type="button" data-date={date}
          tabIndex={date === tabDay ? 0 : -1}
          aria-disabled={!available}
          data-unavailable={Boolean(read.data && !available)}
          data-conflict={conflicts.some(day => day.date === date)}
          aria-pressed={selected}
          aria-current={date === (read.data?.today || today) ? 'date' : undefined}
          aria-label={formatCalendarDay(date, true) + ', ' + state + (selected ? ', vybráno' : '') + (conflicts.some(day => day.date === date) ? ', vybraný den není dostupný' : '')}
          $selected={selected} $range={Boolean(selection.startDate && selection.endDate && date > selection.startDate && date < selection.endDate)}
          onFocus={() => setFocused(date)}
          onKeyDown={event => {
            const offsets: Record<string, number> = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7};
            const offset = offsets[event.key];
            if (offset === undefined) return;
            event.preventDefault();
            const next = dates[Math.max(0, Math.min(dates.length - 1, index + offset))];
            root.current?.querySelector<HTMLButtonElement>('[data-date="' + next + '"]')?.focus();
          }}
          onClick={() => {
            if (!available) return;
            if(selection.rentalMode==='studio') onChange(date,date);
            else if (choosingEnd) onChange(selection.startDate, date);
            else onChange(date, '');
          }}>{read.loading ? <Skeleton $height="42px"/> : Number(date.slice(-2))}</Day>;
      })}
    </Grid>
    {conflicts.length > 0 ? <ConflictNotice role="status">
      Červeně označené dny ve vybraném termínu nejsou pro zvolený způsob převzetí dostupné. Upravte termín nebo způsob převzetí.
    </ConflictNotice> : null}
    {choosingEnd ? <Button variant="ghost" onClick={() => onChange('', '')}>Změnit začátek pronájmu</Button> : null}
  </Shell>;
}
