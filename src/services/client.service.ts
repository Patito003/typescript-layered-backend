import {
  ClientResponseDto,
  CreateClientDto,
  UpdateClientDto,
} from "../dtos/client.dto";
import {
  PaginationQueryDto,
  PaginatedResponseDto,
} from "../dtos/pagination.dto";
import { IClientRepository } from "../interfaces/client.interface";
import { buildPaginationMeta } from "../helpers/pagination.helper";
import { AppError } from "../errors/app.error";

export class ClientService {
  constructor(private readonly clientRepository: IClientRepository) {}

  async listAll(
    query: PaginationQueryDto,
  ): Promise<PaginatedResponseDto<ClientResponseDto>> {
    const { page, limit } = query;
    const { items, total } = await this.clientRepository.findAll(page, limit);

    return {
      items: items.map((client) => ({
        id: client.id,
        name: client.name,
        contacts: client.contacts,
      })),
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async listById(id: string): Promise<ClientResponseDto> {
    const client = await this.clientRepository.findById(id);
    if (!client) {
      throw new AppError("Client not found", 404);
    }

    return {
      id: client.id,
      name: client.name,
    };
  }

  async create(data: CreateClientDto): Promise<ClientResponseDto> {
    const client = await this.clientRepository.create({
      name: data.name,
    });

    return {
      id: client.id,
      name: client.name,
      createdAt: client.createdAt,
    };
  }

  async update(id: string, data: UpdateClientDto): Promise<ClientResponseDto> {
    const client = await this.clientRepository.findById(id);

    if (!client) {
      throw new AppError("Client not found", 404);
    }

    const payload: UpdateClientDto = {
      ...(data.name !== undefined && {
        name: data.name,
      }),
    };

    const updatedClient = await this.clientRepository.update(id, payload);

    return {
      id: updatedClient.id,
      name: updatedClient.name,
      updatedAt: updatedClient.updatedAt,
    };
  }

  async delete(id: string) {
    const client = await this.clientRepository.findById(id);
    if (!client) {
      throw new AppError("Client not found", 404);
    }

    await this.clientRepository.delete(id);
  }
}
