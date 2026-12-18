import { categories, priceLabel } from "@/components/balam/services";
import settingsFile from "./booking-settings.json";
import { legalReviewReady } from "./legal-config";

export type Professional = { id: string; name: string; specialty: string; categories: string[] };
export type Schedule = { open: number; close: number; days: number[]; interval: number; horizon: number };
export type BookingService = { id: string; name: string; category: string; categoryName: string; price: number; priceLabel: string; duration: number; clinical: boolean };
export type BookingCatalog = { demo: boolean; services: BookingService[]; professionals: Professional[]; schedule: Schedule; today: string };
type Settings = { approved: boolean; schedule: Schedule; professionals: Professional[]; durations: Record<string, number> };
const settings: Settings = settingsFile;
const demoDurations: Record<string, number> = { maquillaje: 60, mirada: 75, unas: 90, faciales: 60, corporales: 60, novias: 120, estetica: 45 };
const demoProfessionals: Professional[] = [
  { id: "demo-maquillaje", name: "Especialista en maquillaje", specialty: "Maquillaje social y novias · Perfil de muestra", categories: ["maquillaje", "novias"] },
  { id: "demo-mirada", name: "Especialista en mirada", specialty: "Cejas y pestañas · Perfil de muestra", categories: ["mirada"] },
  { id: "demo-unas", name: "Especialista en uñas", specialty: "Manicura y pedicura · Perfil de muestra", categories: ["unas"] },
  { id: "demo-cuidado", name: "Especialista en cuidado", specialty: "Facial y corporal · Perfil de muestra", categories: ["faciales", "corporales"] },
  { id: "demo-clinica", name: "Profesional de valoración", specialty: "Valoración estética · Perfil de muestra", categories: ["estetica"] },
];
const slug = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const serviceDefinitions = categories.flatMap(category => category.services.map(service => ({
  id: `${category.id}-${slug(service.name)}`, name: service.name, category: category.id,
  categoryName: category.name, price: service.price, priceLabel: priceLabel(service), clinical: category.id === "estetica",
})));

export function bookingReady() {
  const s = settings.schedule;
  return legalReviewReady() && settings.approved && process.env.BOOKINGS_ENABLED === "true" && !!process.env.DATABASE_URL &&
    Number.isInteger(s.open) && Number.isInteger(s.close) && s.open >= 0 && s.close <= 24 && s.open < s.close &&
    Number.isInteger(s.interval) && s.interval >= 5 && s.interval <= 120 &&
    Number.isInteger(s.horizon) && s.horizon >= 1 && s.horizon <= 365 &&
    s.days.length > 0 && s.days.every(day => Number.isInteger(day) && day >= 0 && day <= 6) &&
    settings.professionals.length > 0 && new Set(settings.professionals.map(p => p.id)).size === settings.professionals.length &&
    settings.professionals.every(p => p.id && p.name && p.categories.length > 0) &&
    serviceDefinitions.every(service => Number.isInteger(settings.durations[service.id]) && settings.durations[service.id] > 0 &&
      settings.durations[service.id] <= (s.close - s.open) * 60 && settings.professionals.some(p => p.categories.includes(service.category)));
}

export function today() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Guayaquil", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}
export function getBookingCatalog(): BookingCatalog {
  const demo = !bookingReady();
  return { demo, today: today(), schedule: demo ? { open: 10, close: 19, days: [1, 2, 3, 4, 5, 6], interval: 30, horizon: 90 } : settings.schedule,
    professionals: (demo ? demoProfessionals : settings.professionals).filter(professional => professional.categories.some(id => categories.some(category => category.id === id))),
    services: serviceDefinitions.map(service => ({ ...service, duration: demo ? demoDurations[service.category] : settings.durations[service.id] })),
  };
}
