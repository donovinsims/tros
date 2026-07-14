import type { Cents } from '../types/domain';

export function money(cents: Cents): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function moneyCompact(cents: Cents): string {
  return cents % 100 === 0 ? `$${cents / 100}` : money(cents);
}

export function formatTime(iso: string): string {
  const d = new Date(iso);
  let h = d.getHours();
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${String(d.getMinutes()).padStart(2, '0')} ${ampm}`;
}

export function formatTimeRange(startIso: string, endIso: string): string {
  return `${formatTime(startIso)} – ${formatTime(endIso)}`;
}
