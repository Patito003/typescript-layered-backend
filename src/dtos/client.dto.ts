import { z } from "zod";

import { sanitizeText } from "../helpers/sanitize.helper";

export const createClientSchema = z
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
  })
  .strict();

export type CreateClientDto = z.infer<typeof createClientSchema>;

export const clientIdSchema = z.object({
  id: z.uuid({ error: "Invalid UUID format" }),
});

export const updateClientSchema = createClientSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

export type UpdateClientDto = z.infer<typeof updateClientSchema>;

export interface ClientResponseDto {
  id: string;
  name: string;
  createdAt?: Date;
  updatedAt?: Date;
}
