import express from "express";

import { env } from "./config/env";
import { logger } from "./config/logger";

import { httpLogger } from "./middlewares/logger.middleware";
import { errorHandler } from "./middlewares/error-handler.middleware";

import { routes } from "./routes";

const app = express();

app.use(httpLogger);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", routes);

app.use(errorHandler);

app.listen(env.PORT, () => {
  logger.info(
    `Server is running on http://localhost:${env.PORT} (${env.NODE_ENV})`,
  );
});
