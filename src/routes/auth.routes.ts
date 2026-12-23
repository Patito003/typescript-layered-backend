import { Router } from "express";

import { validateBody } from "../middlewares/request-validator.middleware";
import { registerSchema, loginSchema } from "../dtos/auth.dto";
import { makeAuthController } from "../factories/auth.factory";

export const authRoutes = Router();
const authController = makeAuthController();

// POST /api/auth/register
authRoutes.post(
  "/register",
  validateBody(registerSchema),
  authController.register,
);

// POST /api/auth/login
authRoutes.post("/login", validateBody(loginSchema), authController.login);
