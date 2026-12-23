import { Response, NextFunction } from "express";

import { AuthRequest } from "../interfaces/auth.interface";
import { sendSuccess } from "../helpers/response.helper";
import { ClientService } from "../services/client.service";
import { CreateClientDto, UpdateClientDto } from "../dtos/client.dto";
import { PaginationQueryDto } from "../dtos/pagination.dto";

export class ClientController {
  constructor(private readonly clientService: ClientService) {}

  // GET /api/client
  getAll = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const query = res.locals.query as PaginationQueryDto;
      const clients = await this.clientService.listAll(query);
      sendSuccess(res, 200, clients);
    } catch (error) {
      next(error);
    }
  };

  // GET /api/client/:id
  getById = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const id = req.params?.id as string;
      const client = await this.clientService.listById(id);

      sendSuccess(res, 200, client);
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

      sendSuccess(res, 201, client, "Client created successfully");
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

      sendSuccess(res, 200, client, "Client updated successfully");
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

      sendSuccess(res, 204, null, "Client deleted successfully");
    } catch (error) {
      next(error);
    }
  };
}
