import assert from "node:assert/strict";
import test from "node:test";
import { getBookingCatalog, bookingReady } from "../src/lib/booking-config";
import { calendarCells, overlaps, selectableDate, shiftDate, slotsFor, validDate } from "../src/lib/booking-schedule";
const catalog = getBookingCatalog();
const schedule = catalog.schedule;
test("demo catalogue offers 57 active services, starting with aesthetics and excluding nails", () => {
  assert.equal(catalog.demo, true); assert.equal(bookingReady(), false);
  assert.equal(catalog.services.length, 57);
  assert.equal(new Set(catalog.services.map(s => s.id)).size, 57);
  assert.equal(catalog.services[0].category, "estetica");
  assert.equal(catalog.services.at(-1)?.category, "maquillaje");
  assert.ok(catalog.services.every(service => service.category !== "unas"));
  assert.ok(catalog.professionals.every(professional => professional.id !== "demo-unas"));
  for (const service of catalog.services) {
    assert.ok(Number.isInteger(service.duration) && service.duration > 0);
    assert.ok(catalog.professionals.some(p => p.categories.includes(service.category)));
  }
  assert.equal(catalog.services.find(s => s.name === "Limpieza facial profunda")?.priceLabel, "Desde $40");
  assert.equal(catalog.services.find(s => s.name === "Efectos de pestañas en tendencia")?.priceLabel, "Desde $40–$60");
  assert.ok(catalog.services.every(service => service.priceLabel.startsWith("Desde $")));
});
test("calendar validates real dates, leap years and booking horizon", () => {
  assert.equal(validDate("2026-02-29"), false); assert.equal(validDate("2028-02-29"), true);
  assert.equal(validDate("2026-13-01"), false); assert.equal(validDate("2026-04-31"), false);
  assert.equal(selectableDate("2026-12-09", "2026-12-10", schedule), false);
  assert.equal(selectableDate("2026-12-13", "2026-12-10", schedule), false);
  assert.equal(selectableDate("2027-12-10", "2026-12-10", schedule), false);
  assert.equal(shiftDate("2026-12-31", 1), "2027-01-01");
  assert.equal(calendarCells("2026-12").filter(Boolean).length, 31);
});
test("availability uses local time, duration, closure and half-hour starts", () => {
  const now = new Date("2026-12-10T15:15:00-05:00").getTime();
  assert.deepEqual(slotsFor("2026-12-10", 120, schedule, "2026-12-10", now), ["15:30", "16:00", "16:30", "17:00"]);
  assert.equal(slotsFor("2026-12-13", 60, schedule, "2026-12-10", now).length, 0);
  assert.equal(slotsFor("2026-04-31", 60, schedule, "2026-01-01", now).length, 0);
  assert.equal(slotsFor("2026-12-10", -1, schedule, "2026-12-10", now).length, 0);
  assert.equal(slotsFor("2026-12-10", 600, schedule, "2026-12-10", now).length, 0);
});
test("overlaps blocks partial intersections while allowing adjacent appointments", () => {
  assert.equal(overlaps("10:00", 90, "10:30", 60), true);
  assert.equal(overlaps("10:30", 60, "10:00", 90), true);
  assert.equal(overlaps("10:00", 120, "10:30", 30), true);
  assert.equal(overlaps("10:00", 90, "11:30", 30), false);
  assert.equal(overlaps("11:30", 30, "10:00", 90), false);
});
