import express from "express";
import helmet from "helmet";
import cors from "cors";

import { env } from "./config/env";
import { logger } from "./config/logger";

import { globalRateLimiter } from "./middlewares/rate-limit.middleware";
import { httpLogger } from "./middlewares/logger.middleware";
import { errorHandler } from "./middlewares/error-handler.middleware";

import { routes } from "./routes";

const app = express();

// HTTP security
app.disable("x-powered-by");
app.use(helmet());
app.use(
  cors({
    origin: env.NODE_ENV === "production" ? env.CORS_ORIGIN : "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  }),
);

// Observability e Rate Limit global
app.use(httpLogger);
app.use(globalRateLimiter);

app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));

app.use("/api", routes);

app.use(errorHandler);

app.listen(env.PORT, () => {
  logger.info(
    `Server is running on http://localhost:${env.PORT} (${env.NODE_ENV})`,
  );
});
