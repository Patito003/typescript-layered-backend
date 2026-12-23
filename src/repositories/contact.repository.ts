import { prisma } from "../prisma";

import { CreateContactDto, UpdateContactDto } from "../dtos/contact.dto";
import { IContactRepository } from "../interfaces/contact.interface";
import { ContactModel, ContactWithClientModel } from "../models/contact.model";

const clientInclude = {
  client: {
    select: {
      id: true,
      name: true,
    },
  },
} as const;

export class ContactRepository implements IContactRepository {
  async findAll(): Promise<ContactWithClientModel[]> {
    return prisma.contact.findMany({
      orderBy: {
        createdAt: "desc",
      },
      include: clientInclude,
    });
  }

  async findById(id: string): Promise<ContactWithClientModel | null> {
    return prisma.contact.findUnique({
      where: { id },
      include: clientInclude,
    });
  }

  async findByEmail(email: string): Promise<ContactModel | null> {
    return prisma.contact.findUnique({
      where: { email },
    });
  }

  async create(data: CreateContactDto): Promise<ContactWithClientModel> {
    return prisma.contact.create({
      data: {
        name: data.name,
        email: data.email,
        clientId: data.clientId ?? null,
      },
      include: clientInclude,
    });
  }

  async update(
    id: string,
    data: UpdateContactDto,
  ): Promise<ContactWithClientModel> {
    return prisma.contact.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.email !== undefined && { email: data.email }),
        ...(data.clientId !== undefined && { clientId: data.clientId }),
      },
      include: clientInclude,
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.contact.delete({
      where: { id },
    });
  }
}
