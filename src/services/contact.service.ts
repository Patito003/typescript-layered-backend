import {
  ContactResponseDto,
  CreateContactDto,
  UpdateContactDto,
} from "../dtos/contact.dto";
import { IContactRepository } from "../interfaces/contact.interface";
import { IClientRepository } from "../interfaces/client.interface";
import { AppError } from "../errors/app.error";
import { sanitizeText } from "../helpers/sanitize.helper";

export class ContactService {
  constructor(
    private readonly contactRepository: IContactRepository,
    private readonly clientRepository: IClientRepository,
  ) {}

  async listAll(): Promise<ContactResponseDto[]> {
    const contacts = await this.contactRepository.findAll();

    return contacts.map((contact) => ({
      id: contact.id,
      name: contact.name,
      email: contact.email,
      client: contact.client,
    }));
  }

  async listById(id: string): Promise<ContactResponseDto> {
    const contact = await this.contactRepository.findById(id);
    if (!contact) {
      throw new AppError("Contact not found", 404);
    }

    return {
      id: contact.id,
      name: contact.name,
      email: contact.email,
      client: contact.client,
    };
  }

  async create(data: CreateContactDto): Promise<ContactResponseDto> {
    const existingEmail = await this.contactRepository.findByEmail(data.email);
    if (existingEmail) {
      throw new AppError("Email already in use", 409);
    }

    if (data.clientId) {
      const client = await this.clientRepository.findById(data.clientId);
      if (!client) {
        throw new AppError("Client not found", 404);
      }
    }

    const sanitizedName = sanitizeText(data.name);

    const contact = await this.contactRepository.create({
      name: sanitizedName,
      email: data.email,
      clientId: data.clientId ?? null,
    });

    return {
      id: contact.id,
      name: contact.name,
      email: contact.email,
      client: contact.client,
      createdAt: contact.createdAt,
    };
  }

  async update(
    id: string,
    data: UpdateContactDto,
  ): Promise<ContactResponseDto> {
    const contact = await this.contactRepository.findById(id);
    if (!contact) {
      throw new AppError("Contact not found", 404);
    }

    if (data.email && data.email !== contact.email) {
      const existingEmail = await this.contactRepository.findByEmail(
        data.email,
      );
      if (existingEmail) {
        throw new AppError("Email already in use", 409);
      }
    }

    if (data.clientId) {
      const client = await this.clientRepository.findById(data.clientId);
      if (!client) {
        throw new AppError("Client not found", 404);
      }
    }

    const payload: UpdateContactDto = {
      ...(data.name !== undefined && {
        name: sanitizeText(data.name),
      }),
      ...(data.email !== undefined && { email: data.email }),
      ...(data.clientId !== undefined && { clientId: data.clientId }),
    };

    const updatedContact = await this.contactRepository.update(id, payload);

    return {
      id: updatedContact.id,
      name: updatedContact.name,
      email: updatedContact.email,
      client: updatedContact.client,
      updatedAt: updatedContact.updatedAt,
    };
  }

  async delete(id: string): Promise<void> {
    const contact = await this.contactRepository.findById(id);
    if (!contact) {
      throw new AppError("Contact not found", 404);
    }

    await this.contactRepository.delete(id);
  }
}
