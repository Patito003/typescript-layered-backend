import { app } from "./app";
import { env } from "./config/env";
import { logger } from "./config/logger";
import { prisma } from "./prisma";

const server = app.listen(env.PORT, () => {
  logger.info(
    `Server is running on http://localhost:${env.PORT} (${env.NODE_ENV})`,
  );
});

let isShuttingDown = false;

const gracefulShutdown = async (signal: NodeJS.Signals): Promise<void> => {
  if (isShuttingDown) return;
  isShuttingDown = true;

  logger.info(`Received ${signal}. Starting graceful shutdown...`);

  const forceExitTimeout = setTimeout(() => {
    logger.error("Graceful shutdown timed out. Forcing exit.");
    process.exit(1);
  }, 10_000);
  forceExitTimeout.unref();

  server.close(async (err) => {
    if (err) {
      logger.error({ err }, "Error closing HTTP server");
      process.exit(1);
    }

    try {
      await prisma.$disconnect();
      logger.info("Database connection closed. Shutdown complete.");
      process.exit(0);
    } catch (disconnectError) {
      logger.error({ err: disconnectError }, "Error disconnecting database");
      process.exit(1);
    }
  });
};

process.on("SIGTERM", () => void gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => void gracefulShutdown("SIGINT"));