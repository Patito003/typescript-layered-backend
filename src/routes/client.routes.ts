import Router from "express";

import { validateBody } from "../middlewares/body-validator";
import { createClientSchema, updateClientSchema } from "../dtos/client.dto";
import { makeClientController } from "../factories/client.factory";

import {
  getClients,
  getClientById,
  deleteClient,
} from "../controllers/client.controller";

const clientRoutes = Router();
const clientController = makeClientController();

clientRoutes.post(
  "/client",
  validateBody(createClientSchema),
  clientController.create,
);

clientRoutes.put(
  "/client/:id",
  validateBody(updateClientSchema),
  clientController.update,
);

clientRoutes.get("/client", getClients);
clientRoutes.get("/client/:id", getClientById);
clientRoutes.delete("/client/:id", deleteClient);

export { clientRoutes };
