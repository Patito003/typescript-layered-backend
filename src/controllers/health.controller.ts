import { Request, Response } from "express";

import { prisma } from "../prisma";
import { sendSuccess } from "../helpers/response.helper";

export class HealthController {
  check = async (_req: Request, res: Response): Promise<void> => {
    const basePayload = {
      uptime: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    };

    try {
      await prisma.$queryRaw`SELECT 1`;

      sendSuccess(res, 200, {
        ...basePayload,
        database: "up",
      });
    } catch {
      res.status(503).json({
        status: "error",
        message: "Service unavailable",
        data: {
          ...basePayload,
          database: "down",
        },
      });
    }
  };
}
