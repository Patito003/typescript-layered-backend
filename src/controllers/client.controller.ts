import { Response, NextFunction } from "express";

import { AuthRequest } from "../interfaces/auth.interface";
import { errorMessage } from "../helpers/response.helper";
import { ClientService } from "../services/client.service";
import { CreateClientDto, UpdateClientDto } from "../dtos/client.dto";

import Clients from "../database/clientsData";

export class ClientController {
  constructor(private readonly clientService: ClientService) {}

  // POST /api/client
  create = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const payload = req.body as CreateClientDto;
      const client = await this.clientService.create(payload);

      res.status(201).json({
        message: "Client created successfully",
        client,
      });
    } catch (error) {
      next(error);
    }
  };

  update = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const id = req.params?.id as string;
      const payload = req.body as UpdateClientDto;
      const client = await this.clientService.update(id, payload);

      res.status(201).json({
        message: "Client updated successfully",
        client,
      });
    } catch (error) {
      next(error);
    }
  };
}

// GET /api/client
const getClients = (req: AuthRequest, res: Response): void => {
  res.status(200).json(Clients);
};

// GET /api/client/:id
const getClientById = (req: AuthRequest, res: Response): void => {
  const id = req?.params?.id;
  if (!id) {
    errorMessage(res, 400, "Client ID is required");
    return;
  }

  const clientIndex = Clients.findIndex(
    (clientDataBase) => clientDataBase.id === id,
  );
  if (clientIndex === -1) {
    errorMessage(res, 404, "Client not found");
    return;
  }

  res.status(200).json(Clients[clientIndex]);
};

// PUT /api/client/:id
const updateClient = (req: AuthRequest, res: Response): void => {
  const client = req.body;
  const id = req.params?.id;

  if (!id) {
    errorMessage(res, 400, "Client ID is required");
    return;
  }

  const clientIndex = Clients.findIndex(
    (clientDataBase) => clientDataBase.id === id,
  );
  if (clientIndex === -1) {
    errorMessage(res, 404, "Client not found");
    return;
  }

  Clients[clientIndex] = client;

  res.status(200).json({ message: "Client updated successfully", client });
};

// DELETE /api/client/:id
const deleteClient = (req: AuthRequest, res: Response): void => {
  const id = req.params?.id;

  if (!id) {
    errorMessage(res, 400, "Client ID is required");
    return;
  }

  const clientIndex = Clients.findIndex(
    (clientDataBase) => clientDataBase.id === id,
  );
  if (clientIndex === -1) {
    errorMessage(res, 404, "Client not found");
    return;
  }

  const clientRemoved = Clients.splice(clientIndex, 1);
  res
    .status(200)
    .json({ message: "Client deleted successfully", client: clientRemoved });
};

export { getClients, getClientById, updateClient, deleteClient };
