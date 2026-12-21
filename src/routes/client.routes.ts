import Router from "express";

import { validateBody } from "../middlewares/body-validator";
import { createClientSchema } from "../dtos/client.dto";
import { makeClientController } from "../factories/client.factory";

import { validateClient } from "../middlewares/clientValidator";
import {
  getClients,
  getClientById,
  updateClient,
  deleteClient,
} from "../controllers/client.controller";

const clientRoutes = Router();
const clientController = makeClientController();

clientRoutes.get("/client", getClients);
clientRoutes.get("/client/:id", getClientById);
clientRoutes.post(
  "/client",
  validateBody(createClientSchema),
  clientController.create,
);
clientRoutes.put("/client/:id", validateClient, updateClient);
clientRoutes.delete("/client/:id", deleteClient);

export { clientRoutes };
