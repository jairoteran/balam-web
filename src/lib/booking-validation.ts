import { z } from "zod";
import { PRIVACY_NOTICE_VERSION } from "./legal-version";
export const bookingRequestSchema = z.object({
  requestId: z.uuid(), serviceId: z.string().min(1).max(180), professionalId: z.string().min(1).max(100),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), time: z.string().regex(/^\d{2}:\d{2}$/),
  name: z.string().trim().min(2).max(100), phone: z.string().trim().regex(/^[+\d ()-]{7,20}$/).refine(value => value.replace(/\D/g, "").length >= 7),
  email: z.string().trim().pipe(z.email().max(200)).transform(value => value.toLowerCase()),
  website: z.string().max(0).optional().default(""),
  privacyAcknowledged: z.literal(true), privacyNoticeVersion: z.literal(PRIVACY_NOTICE_VERSION),
});
