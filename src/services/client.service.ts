import {
  ClientResponseDto,
  CreateClientDto,
  UpdateClientDto,
} from "../dtos/client.dto";
import { IClientRepository } from "../interfaces/client.interface";
import { AppError } from "../errors/app.error";
import { sanitizeText } from "../helpers/sanitize.helper";

export class ClientService {
  constructor(private readonly clientRepository: IClientRepository) {}

  async listAll(): Promise<ClientResponseDto[]> {
    return this.clientRepository.findAll();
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
    const sanitizedName = sanitizeText(data.name);

    const client = await this.clientRepository.create({
      name: sanitizedName,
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
        name: sanitizeText(data.name),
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
