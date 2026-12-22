import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";

import { AppError } from "../errors/app.error";
import { ErrorResponse } from "../interfaces/response.interface";

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response<ErrorResponse>,
  _next: NextFunction,
): void {
  if (error instanceof AppError) {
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

  console.error("Unexpected error:", error);

  res.status(500).json({
    status: "error",
    message: "Internal server error",
  });
}
