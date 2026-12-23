import { Router } from "express";

import {
  validateParams,
  validateBody,
} from "../middlewares/request-validator.middleware";
import {
  contactIdSchema,
  createContactSchema,
  updateContactSchema,
} from "../dtos/contact.dto";
import { makeContactController } from "../factories/contact.factory";

export const contactRoutes = Router();
const contactController = makeContactController();

// GET /api/contacts
contactRoutes.get("/", contactController.getAll);

// GET /api/contacts/id
contactRoutes.get(
  "/:id",
  validateParams(contactIdSchema),
  contactController.getById,
);

// POST /api/contacts
contactRoutes.post(
  "/",
  validateBody(createContactSchema),
  contactController.create,
);

// PUT /api/contacts/id
contactRoutes.put(
  "/:id",
  validateParams(contactIdSchema),
  validateBody(updateContactSchema),
  contactController.update,
);

// DELETE /api/contacts/id
contactRoutes.delete(
  "/:id",
  validateParams(contactIdSchema),
  contactController.delete,
);
