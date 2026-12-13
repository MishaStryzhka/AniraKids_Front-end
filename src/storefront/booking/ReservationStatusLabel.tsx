import type { Receipt } from '../api/publicApi';
import { statusLabel } from './bookingModel';
import { useReservationExpiry } from './useReservationExpiry';

export function ReservationStatusLabel({ receipt }: { receipt: Receipt }) {
  return <>{useReservationExpiry(receipt) ? 'Platnost vypršela' : statusLabel(receipt.status)}</>;
}
