import Router from "express";

import { validateParams, validateBody } from "../middlewares/request-validator.middleware";
import {
  clientIdSchema,
  createClientSchema,
  updateClientSchema,
} from "../dtos/client.dto";
import { makeClientController } from "../factories/client.factory";

const clientRoutes = Router();
const clientController = makeClientController();

clientRoutes.get("/client", clientController.getAll);

clientRoutes.get("/client/:id", clientController.getById);

clientRoutes.post(
  "/client",
  validateBody(createClientSchema),
  clientController.create,
);

clientRoutes.put(
  "/client/:id",
  validateParams(clientIdSchema),
  validateBody(updateClientSchema),
  clientController.update,
);

clientRoutes.delete(
  "/client/:id",
  validateParams(clientIdSchema),
  clientController.delete,
);

export { clientRoutes };
