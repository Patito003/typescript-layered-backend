import { CreateClientDto, ClientResponseDto } from "../dtos/client.dto";
import { IClientRepository } from "../interfaces/client.interface";

export class ClientService {
  constructor(private readonly clientRepository: IClientRepository) {}

  async create(data: CreateClientDto): Promise<ClientResponseDto> {
    const normalizedName = data.name.replace(/\s+/g, " ").trim();

    const client = await this.clientRepository.create({
      name: normalizedName,
    });

    return {
      id: client.id,
      name: client.name,
      createdAt: client.createdAt,
    };
  }
}
