import { useReservationExpiry } from './useReservationExpiry';
import {DetailSkeleton} from '../LoadingPanels';
import styled from 'styled-components';
import {useAuth} from '../../hooks/useAuth';
import {loadGuestReservationLinks} from './guestReservationLinks';
import {FulfillmentSummary} from './FulfillmentChoice';
import {useLiveReservation} from './useLiveReservation';
import {useEffect} from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../../design-system/components/Button';
import { routes } from '../../navigation/routes';
import { receiptItems, getAccountReservationStatus, getReservationStatus, isGuestAccessToken } from '../api/publicApi';
import { ReceiptPaymentInformation } from '../payments/PaymentInformation';
import { Copy, Heading, Page, Panel, RouteLink, Title } from '../storefrontStyles';
import { usePublicRead } from '../usePublicRead';
import { formatCalendarDay } from '../../admin/calendar/calendarDates';
import { statusLabel } from './bookingModel';

const Content = styled.div`width:100%;max-width:720px;margin:auto;display:grid;gap:24px;min-width:0;`;

// The capability stays in the fragment: it is not sent in HTTP URLs/referrers.
export function reservationStatusPath(number: string, token: string) {
  return routes.reservation + '/' + encodeURIComponent(number) + '#' + new URLSearchParams({ token });
}

export function BookingStatusPage() {
  const { hash, search, pathname } = useLocation();
  const {reservationNumber}=useParams();
  const auth=useAuth();
  const accountNumber=reservationNumber??new URLSearchParams(search).get('reservation')??'';
  const navigate=useNavigate();
  const params = new URLSearchParams(hash.slice(1));
  const number = reservationNumber ?? params.get('reservation') ?? new URLSearchParams(search).get('paymentReservation') ?? accountNumber;
  let savedToken='';
  try { savedToken=loadGuestReservationLinks().find(link=>link.reservationNumber===number)?.guestAccessToken ?? ''; } catch { /* The saved private link still works if storage is unavailable. */ }
  const token = params.get('token') ?? savedToken;
  const accountMode=Boolean(accountNumber)&&!isGuestAccessToken(token);
  const valid = /^AK-\d{4}-[A-Z0-9]{6}$/.test(number) && (accountMode?auth.isLoggedIn&&!auth.isRefreshing&&Boolean(auth.token):isGuestAccessToken(token));
  useEffect(()=>{
    if(!valid)return;
    const canonical=accountMode?routes.reservation+'/'+encodeURIComponent(number):reservationStatusPath(number,token);
    if(pathname+search+hash!==canonical)navigate(canonical,{replace:true});
  },[valid,hash,search,pathname,number,token,navigate,accountMode]);
  const result = usePublicRead(valid ? number+(accountMode?auth.token:token) : null, signal => accountMode?getAccountReservationStatus(number,auth.token,signal):getReservationStatus(number, token, signal), true);
  const expired = useReservationExpiry(result.data);
  useLiveReservation(valid && !expired?number+(accountMode?auth.token:token):null,()=>{if(!result.loading)result.reload();},false);
  return <Page><Content>
    <Title>Vaše rezervace</Title>
    {(accountMode && auth.isRefreshing) || (valid && result.loading && !result.data) ?
      <DetailSkeleton label="Ověřování aktuálního stavu…"/> : <Panel>
      {accountMode&&!auth.isLoggedIn?<Copy>Pro zobrazení rezervace se <RouteLink to="/ucet">přihlaste</RouteLink>.</Copy>:!valid ? <Copy role="alert">Odkaz na rezervaci není úplný. Otevřete svůj uložený odkaz nebo nás kontaktujte.</Copy>
        : result.error ? <>
          <Copy role="alert">Rezervaci se nepodařilo načíst. Zkontrolujte odkaz nebo nás kontaktujte. Nevytvářejte kvůli tomu novou rezervaci.</Copy>
          <Button onClick={result.reload}>Zkusit znovu</Button>
        </> : result.data ? <>
          <Heading>{result.data.reservationNumber}</Heading>
          <Copy><strong>{expired ? 'Platnost vypršela' : statusLabel(result.data.status)}</strong></Copy>
          {receiptItems(result.data).map((item, index) => <div key={index}>
            <Heading>{item.productName}</Heading><Copy>Velikost: {item.size}</Copy>
          </div>)}
          <Copy>{formatCalendarDay(result.data.startDate)} – {formatCalendarDay(result.data.endDate)}</Copy>
          {result.data.fittingDiscount ? <Copy>Započtená platba za zkoušku {result.data.fittingDiscount.number}: −200 Kč</Copy> : null}
          <FulfillmentSummary value={result.data}/>
        </> : null}
    </Panel>}
    {result.data && !result.error && valid ? <Panel>
          <ReceiptPaymentInformation receipt={result.data} onUpdated={result.reload} access={accountMode?{kind:'account',token:auth.token}:{kind:'guest',token}} />
          {expired && <RouteLink to={routes.contact}>Kontakt</RouteLink>}
          {!expired && <Button disabled={result.loading} onClick={result.reload}>{result.loading ? 'Ověřování stavu…' : 'Aktualizovat stav rezervace'}</Button>}
          {!expired && !accountMode?<Copy>Tento soukromý odkaz si uložte. Každý, kdo jej získá, může zobrazit stav této rezervace a platební pokyny.</Copy>:null}
    </Panel> : null}
    {!expired && <Panel>
      <RouteLink to={routes.contact}>Kontakt</RouteLink>
    </Panel>}
  </Content></Page>;
}
