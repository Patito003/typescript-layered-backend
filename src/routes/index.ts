import { Router } from "express";

import { authenticate } from "../middlewares/auth.middleware";
import { authRateLimiter } from "../middlewares/rate-limit.middleware";

import { healthRoutes } from "./health.routes";
import { authRoutes } from "./auth.routes";
import { clientRoutes } from "./client.routes";
import { contactRoutes } from "./contact.routes";

export const routes = Router();

// Public routes (no authentication required)
routes.use("/health", healthRoutes);
routes.use("/auth", authRateLimiter, authRoutes);

// Protected routes (authentication required)
routes.use(authenticate);
routes.use("/clients", clientRoutes);
routes.use("/contacts", contactRoutes);
