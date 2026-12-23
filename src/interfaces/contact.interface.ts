import { CreateContactDto, UpdateContactDto } from "../dtos/contact.dto";
import { ContactModel, ContactWithClientModel } from "../models/contact.model";

export interface IContactRepository {
  findAll(): Promise<ContactWithClientModel[]>;
  findById(id: string): Promise<ContactWithClientModel | null>;
  findByEmail(email: string): Promise<ContactModel | null>;
  create(data: CreateContactDto): Promise<ContactWithClientModel>;
  update(id: string, data: UpdateContactDto): Promise<ContactWithClientModel>;
  delete(id: string): Promise<void>;
}