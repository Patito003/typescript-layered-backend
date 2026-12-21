import { CreateClientDto } from "../dtos/client.dto";
import { ClientModel } from "../models/client.model";

export interface Client {
  id: string;
  name: string;
}

export interface IClientRepository {
  create(data: CreateClientDto): Promise<ClientModel>;
  findById(id: string): Promise<ClientModel | null>;
  update(id: string, data: CreateClientDto): Promise<ClientModel>;
}
