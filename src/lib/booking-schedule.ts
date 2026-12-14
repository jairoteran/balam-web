import type { Schedule } from "./booking-config";
export function dateKey(date: Date) { return date.toISOString().slice(0, 10); }
export function shiftDate(value: string, days: number) {
  const date = new Date(`${value}T12:00:00Z`); date.setUTCDate(date.getUTCDate() + days); return dateKey(date);
}
export function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00Z`);
  return Number.isFinite(date.getTime()) && dateKey(date) === value;
}
export function selectableDate(value: string, min: string, schedule: Schedule) {
  return validDate(value) && value >= min && value <= shiftDate(min, schedule.horizon) && schedule.days.includes(new Date(`${value}T12:00:00Z`).getUTCDay());
}
export function slotsFor(date: string, duration: number, schedule: Schedule, min: string, now = Date.now()) {
  if (!selectableDate(date, min, schedule) || !Number.isInteger(duration) || duration <= 0) return [];
  const slots: string[] = [];
  for (let m = schedule.open * 60; m + duration <= schedule.close * 60; m += schedule.interval) {
    const time = `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
    if (new Date(`${date}T${time}:00-05:00`).getTime() > now) slots.push(time);
  }
  return slots;
}
export function overlaps(a: string, ad: number, b: string, bd: number) {
  const mins = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
  return mins(a) < mins(b) + bd && mins(b) < mins(a) + ad;
}
export function calendarCells(month: string): (string | null)[] {
  const first = new Date(`${month}-01T12:00:00Z`);
  const offset = (first.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  return Array.from({ length: Math.ceil((offset + days) / 7) * 7 }, (_, index) => {
    const day = index - offset + 1; return day < 1 || day > days ? null : `${month}-${String(day).padStart(2, "0")}`;
  });
}
export function shiftMonth(month: string, delta: number) {
  const date = new Date(`${month}-01T12:00:00Z`); date.setUTCMonth(date.getUTCMonth() + delta); return dateKey(date).slice(0, 7);
}
