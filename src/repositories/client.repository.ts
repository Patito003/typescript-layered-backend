import { prisma } from "../prisma";

import { CreateClientDto } from "../dtos/client.dto";
import { IClientRepository } from "../interfaces/client.interface";
import { ClientModel } from "../models/client.model";

export class ClientRepository implements IClientRepository {
  async create(data: CreateClientDto): Promise<ClientModel> {
    return prisma.client.create({
      data: {
        name: data.name,
      },
    });
  }
}
