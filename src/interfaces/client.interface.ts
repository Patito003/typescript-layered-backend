import { CreateClientDto, UpdateClientDto } from "../dtos/client.dto";
import { ClientModel, ClientWithContactsModel } from "../models/client.model";
import { PaginatedRepositoryResult } from "../dtos/pagination.dto";

export interface IClientRepository {
  findAll(
    page: number,
    limit: number,
  ): Promise<PaginatedRepositoryResult<ClientWithContactsModel>>;
  findById(id: string): Promise<ClientWithContactsModel | null>;
  create(data: CreateClientDto): Promise<ClientModel>;
  update(id: string, data: UpdateClientDto): Promise<ClientModel>;
  delete(id: string): Promise<void>;
}
