import { CreateClientDto, UpdateClientDto } from "../dtos/client.dto";
import { ClientModel, ClientWithContactsModel } from "../models/client.model";

export interface IClientRepository {
  findAll(): Promise<ClientModel[]>;
  findById(id: string): Promise<ClientWithContactsModel | null>;
  create(data: CreateClientDto): Promise<ClientModel>;
  update(id: string, data: UpdateClientDto): Promise<ClientModel>;
  delete(id: string): Promise<void>;
}