import { z } from "zod";

const createClientSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: "Name is required" })
    .max(100, { message: "Name must be at most 100 characters" }),
});

type CreateClientDto = z.infer<typeof createClientSchema>;

interface ClientResponseDto {
  id: string;
  name: string;
  createdAt: Date;
}

export { createClientSchema, CreateClientDto, ClientResponseDto };
