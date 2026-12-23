import type { ClientSummary } from "./client.model";

export interface ContactModel {
  id: string;
  name: string;
  email: string;
  clientId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export type ContactSummary = Pick<ContactModel, "id" | "name" | "email">;

export interface ContactWithClientModel extends ContactModel {
  client: ClientSummary | null;
}