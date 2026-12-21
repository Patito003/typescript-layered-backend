import { ClientRepository } from "../repositories/client.repository";
import { ClientService } from "../services/client.service";
import { ClientController } from "../controllers/client.controller";

export const makeClientController = () => {
  const clientRepository = new ClientRepository();
  const clientService = new ClientService(clientRepository);
  return new ClientController(clientService);
};
