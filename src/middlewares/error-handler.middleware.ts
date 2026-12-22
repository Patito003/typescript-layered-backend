import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";

import { logger } from "../config/logger";
import { AppError } from "../errors/app.error";
import { ErrorResponse } from "../interfaces/response.interface";

interface BodyParserError extends Error {
  status?: number;
  type?: string;
}

export function errorHandler(
  error: unknown,
  req: Request,
  res: Response<ErrorResponse>,
  _next: NextFunction,
): void {
  const log = req.log ?? logger;

  if (error instanceof Error) {
    const parserError = error as BodyParserError;

    if (parserError.type === "entity.parse.failed") {
      log.warn(
        { reason: parserError.message },
        "Invalid JSON syntax in request body",
      );

      res.status(400).json({
        status: "error",
        message: "Invalid JSON syntax in request body",
      });
      return;
    }

    if (parserError.type === "entity.too.large") {
      log.warn({ reason: parserError.message }, "Request payload too large");

      res.status(413).json({
        status: "error",
        message: "Request payload exceeds the allowed limit",
      });
      return;
    }
  }

  if (error instanceof AppError) {
    log.warn(
      {
        statusCode: error.statusCode,
        method: req.method,
        url: req.originalUrl,
      },
      error.message,
    );

    res.status(error.statusCode).json({
      status: "error",
      message: error.message,
    });
    return;
  }

  if (error instanceof ZodError) {
    res.status(400).json({
      status: "validation_error",
      message: "Invalid request data",
      details: error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  log.error(
    { err: error, method: req.method, url: req.originalUrl },
    "Unexpected internal error",
  );

  res.status(500).json({
    status: "error",
    message: "Internal server error",
  });
}