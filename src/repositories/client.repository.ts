import { prisma } from "../prisma";

import { CreateClientDto, UpdateClientDto } from "../dtos/client.dto";
import { PaginatedRepositoryResult } from "../dtos/pagination.dto";
import { IClientRepository } from "../interfaces/client.interface";
import { ClientModel, ClientWithContactsModel } from "../models/client.model";

export class ClientRepository implements IClientRepository {
  async findAll(
    page: number,
    limit: number,
  ): Promise<PaginatedRepositoryResult<ClientWithContactsModel>> {
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      prisma.client.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          contacts: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      }),
      prisma.client.count(),
    ]);

    return { items, total };
  }

  async findById(id: string): Promise<ClientWithContactsModel | null> {
    return prisma.client.findUnique({
      where: { id },
      include: {
        contacts: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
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
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
      },
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.client.delete({
      where: { id },
    });
  }
}
