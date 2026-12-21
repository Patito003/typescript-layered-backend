import { prisma } from "../prisma";

import { CreateClientDto, UpdateClientDto } from "../dtos/client.dto";
import { IClientRepository } from "../interfaces/client.interface";
import { ClientModel } from "../models/client.model";

export class ClientRepository implements IClientRepository {
  async findAll(): Promise<ClientModel[]> {
    return prisma.client.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  async findById(id: string): Promise<ClientModel | null> {
    return prisma.client.findUnique({
      where: { id },
    });
  }
  async create(data: CreateClientDto): Promise<ClientModel> {
    return prisma.client.create({
      data: {
        name: data.name,
      },
    });
  }

  async update(id: string, data: UpdateClientDto): Promise<ClientModel> {
    return prisma.client.update({
      where: {
        id,
      },
      data: {
        name: data.name,
      },
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.client.delete({
      where: {
        id,
      },
    });
  }
}
