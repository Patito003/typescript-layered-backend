import "dotenv/config";
import express from "express";

import logger from "./middlewares/logger";
import { errorHandler } from "./middlewares/error-handler.middleware";
import { authenticateToken } from "./middlewares/authValidator";
import { clientRoutes } from "./routes/client.routes";
import authRoutes from "./routes/auth.routes";

const PORT: number = 3000;
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(logger);

// Public routes (no authentication required)
app.use("/api", authRoutes);

// Protected routes (authentication required)
app.use(authenticateToken);
app.use("/api", clientRoutes);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
