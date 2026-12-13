import { useEffect, useReducer } from 'react';
import type { Receipt } from '../api/publicApi';

export function useReservationExpiry(receipt?: Receipt | null) {
  const [, tick] = useReducer((n: number) => n + 1, 0);
  const deadline = receipt?.status === 'pending' && receipt.expiresAt
    ? Date.parse(receipt.expiresAt) : NaN;
  const expired = receipt?.status === 'pending' &&
    (receipt.pendingExpired === true || deadline <= Date.now());

  useEffect(() => {
    if (expired || !Number.isFinite(deadline)) return;
    let timer: number;
    function schedule() {
      const remaining = deadline - Date.now();
      if (remaining <= 0) tick();
      else timer = window.setTimeout(schedule, Math.min(remaining, 2147483647));
    }
    schedule();
    return () => window.clearTimeout(timer);
  }, [deadline, expired]);
  return expired;
}
