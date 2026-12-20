import nodemailer from "nodemailer";
import { business } from "./business";
export async function sendBookingEmail(data: { name: string; email: string; serviceName: string; professionalName: string; date: string; time: string; id: string }) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_FROM) return false;
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), secure: process.env.SMTP_PORT === "465", requireTLS: process.env.SMTP_PORT !== "465",
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } : undefined,
    connectionTimeout: 5000, greetingTimeout: 5000, socketTimeout: 8000,
  });
  await transport.sendMail({ from: process.env.SMTP_FROM, to: data.email, replyTo: business.email,
    subject: "Tu cita en BALAM Beauty & Aesthetics",
    text: `Hola ${data.name}. Tu cita está reservada: ${data.serviceName}, con ${data.professionalName}, el ${data.date} a las ${data.time} (hora de Ecuador). Referencia: ${data.id}. BALAM Beauty & Aesthetics · ${business.location}. Ubicación: ${business.mapHref}. Contacto: ${business.phone} · ${business.email}.`,
  });
  return true;
}
