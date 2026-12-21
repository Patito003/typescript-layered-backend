import { z } from "zod";

const createClientSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: "Name is required" })
    .max(100, { message: "Name must be at most 100 characters" }),
});

type CreateClientDto = z.infer<typeof createClientSchema>;

const clientIdSchema = z.object({
  id: z.uuid({ error: "Invalid UUID format" }),
});

const updateClientSchema = createClientSchema;

type UpdateClientDto = z.infer<typeof updateClientSchema>;

interface ClientResponseDto {
  id: string;
  name: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export {
  ClientResponseDto,
  createClientSchema,
  CreateClientDto,
  clientIdSchema,
  updateClientSchema,
  UpdateClientDto,
};
