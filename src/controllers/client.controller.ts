import { Response, NextFunction } from "express";

import { AuthRequest } from "../interfaces/auth.interface";
import { errorMessage } from "../helpers/response.helper";
import { ClientService } from "../services/client.service";
import { CreateClientDto, UpdateClientDto } from "../dtos/client.dto";

export class ClientController {
  constructor(private readonly clientService: ClientService) {}

  // GET /api/client
  getAll = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const cliens = await this.clientService.listAll();
      res.status(200).json(cliens);
    } catch (error) {
      next(error);
    }
  };

  // GET /api/client/:id
  getById = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const id = req.params?.id as string;
      const client = await this.clientService.listById(id);
      if (!client) {
        errorMessage(res, 404, "Client not found");
        return;
      }

      res.status(200).json(client);
    } catch (error) {
      next(error);
    }
  };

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

  // PUT /api/client/:id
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

  // DELETE /api/client/:id
  delete = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const id = req.params?.id as string;
      await this.clientService.delete(id);

      res.status(200).json({ message: "Client deleted successfully" });
    } catch (error) {
      next(error);
    }
  };
}
