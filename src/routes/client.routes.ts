import { Router } from "express";

import {
  validateParams,
  validateBody,
} from "../middlewares/request-validator.middleware";
import {
  clientIdSchema,
  createClientSchema,
  updateClientSchema,
} from "../dtos/client.dto";
import { makeClientController } from "../factories/client.factory";

export const clientRoutes = Router();
const clientController = makeClientController();

// GET /api/clients
clientRoutes.get("/", clientController.getAll);

// GET /api/clients/id
clientRoutes.get(
  "/:id",
  validateParams(clientIdSchema),
  clientController.getById,
);

// POST /api/clients
clientRoutes.post(
  "/",
  validateBody(createClientSchema),
  clientController.create,
);

// PUT /api/clients/id
clientRoutes.put(
  "/:id",
  validateParams(clientIdSchema),
  validateBody(updateClientSchema),
  clientController.update,
);

// DELETE /api/clients/id
clientRoutes.delete(
  "/:id",
  validateParams(clientIdSchema),
  clientController.delete,
);
