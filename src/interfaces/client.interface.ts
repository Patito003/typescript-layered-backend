import { CreateClientDto } from "../dtos/client.dto";
import { ClientModel } from "../models/client.model";

export interface Client {
  id: string;
  name: string;
}

export interface IClientRepository {
  findAll(): Promise<ClientModel[]>;
  findById(id: string): Promise<ClientModel | null>;
  create(data: CreateClientDto): Promise<ClientModel>;
  update(id: string, data: CreateClientDto): Promise<ClientModel>;
  delete(id: string): Promise<void>;
}
