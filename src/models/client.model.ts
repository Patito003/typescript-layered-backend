import { ContactSummary } from "./contact.model";
export interface ClientModel {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ClientWithContactsModel extends ClientModel {
  contacts: ContactSummary[];
}

export type ClientSummary = Pick<ClientModel, "id" | "name">;
