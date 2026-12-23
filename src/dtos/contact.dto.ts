import { z } from "zod";
import { sanitizeText } from "../helpers/sanitize.helper";
import type { ClientSummary } from "../models/client.model";

export const createContactSchema = z
  .object({
    name: z
      .string()
      .transform(sanitizeText)
      .pipe(
        z
          .string()
          .min(1, { message: "Name is required" })
          .max(100, { message: "Name must be at most 100 characters" }),
      ),
    email: z
      .string()
      .transform((value) => sanitizeText(value).toLowerCase())
      .pipe(
        z
          .email({ error: "Invalid email format" })
          .max(255, { message: "Email must be at most 255 characters" }),
      ),
    clientId: z
      .uuid({ error: "Invalid client UUID format" })
      .nullable()
      .optional(),
  })
  .strict();

export type CreateContactDto = z.infer<typeof createContactSchema>;

export const contactIdSchema = z.object({
  id: z.uuid({ error: "Invalid UUID format" }),
});

export const updateContactSchema = createContactSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

export type UpdateContactDto = z.infer<typeof updateContactSchema>;

export interface ContactResponseDto {
  id: string;
  name: string;
  email: string;
  client: ClientSummary | null;
  createdAt?: Date;
  updatedAt?: Date;
}
