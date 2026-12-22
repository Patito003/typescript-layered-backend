import { Router } from "express";

import { authenticateToken } from "../middlewares/authValidator";

import authRoutes from "./auth.routes";
import { clientRoutes } from "./client.routes";

export const routes = Router();

// Public routes (no authentication required)
routes.use("/api", authRoutes);

// Protected routes (authentication required)
routes.use("/clients", authenticateToken, clientRoutes);
