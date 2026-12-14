"use client";
import { useRef, useState } from "react";
import type { Schedule } from "@/lib/booking-config";
import { calendarCells, selectableDate, shiftDate, shiftMonth } from "@/lib/booking-schedule";
import b from "./booking.module.css";
export const fullDate = (date: string) => new Intl.DateTimeFormat("es-EC", { dateStyle: "full", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
export function BookingCalendar({ value, minDate, schedule, onSelect }: { value: string; minDate: string; schedule: Schedule; onSelect(date: string): void }) {
  const [month, setMonth] = useState((value || minDate).slice(0, 7));
  const [cursor, setCursor] = useState(value || Array.from({ length: 7 }, (_, i) => shiftDate(minDate, i)).find(date => selectableDate(date, minDate, schedule)) || minDate);
  const calendar = useRef<HTMLDivElement>(null);
  const cells = calendarCells(month);
  const tabDate = cells.includes(cursor) && selectableDate(cursor, minDate, schedule) ? cursor : cells.find(date => date && selectableDate(date, minDate, schedule));
  const monthLabel = new Intl.DateTimeFormat("es-EC", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${month}-01T12:00:00Z`));
  function keyboard(event: React.KeyboardEvent<HTMLButtonElement>, date: string) {
    const day = (new Date(`${date}T12:00:00Z`).getUTCDay() + 6) % 7;
    const offsets: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -day, End: 6 - day };
    if (!(event.key in offsets)) return;
    event.preventDefault();
    let target = shiftDate(date, offsets[event.key]);
    const direction = offsets[event.key] < 0 ? -1 : 1;
    for (let i = 0; i < 7 && !selectableDate(target, minDate, schedule); i++) target = shiftDate(target, direction);
    if (!selectableDate(target, minDate, schedule)) return;
    setMonth(target.slice(0, 7)); setCursor(target);
    requestAnimationFrame(() => calendar.current?.querySelector<HTMLButtonElement>(`[data-date="${target}"]`)?.focus());
  }
  return <div className={b.calendar} ref={calendar}>
    <div className={b.monthNav}>
      <button type="button" disabled={month <= minDate.slice(0, 7)} onClick={() => setMonth(shiftMonth(month, -1))}>Mes anterior</button>
      <span id="booking-calendar-month" aria-live="polite">{monthLabel}</span>
      <button type="button" disabled={month >= shiftDate(minDate, schedule.horizon).slice(0, 7)} onClick={() => setMonth(shiftMonth(month, 1))}>Mes siguiente</button>
    </div>
    <table aria-labelledby="booking-calendar-month"><thead><tr>{["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map(day => <th key={day} scope="col">{day}</th>)}</tr></thead>
      <tbody>{Array.from({ length: cells.length / 7 }, (_, row) => <tr key={row}>{cells.slice(row * 7, row * 7 + 7).map((date, column) => <td key={date || column}>{date && <button type="button" data-date={date} disabled={!selectableDate(date, minDate, schedule)} tabIndex={tabDate === date ? 0 : -1} aria-label={fullDate(date)} aria-pressed={value === date} aria-current={date === minDate ? "date" : undefined} onKeyDown={event => keyboard(event, date)} onClick={() => { setCursor(date); onSelect(date); }}>{Number(date.slice(-2))}</button>}</td>)}</tr>)}</tbody>
    </table>
    <p className={b.calendarCaption}>{value ? fullDate(value) : "Elige un día para ver los horarios."}</p>
    <p className={b.muted}>Días atenuados: fecha pasada o sin atención.</p>
  </div>;
}
