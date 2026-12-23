import { Response } from "express";

import { SuccessResponse } from "../interfaces/response.interface";

export function sendSuccess<T>(
  res: Response,
  statusCode: number,
  data?: T | null,
  message?: string,
): void {
  const responseBody: SuccessResponse<T> = {
    status: "success",
    ...(message && { message }),
    ...(data !== null && data !== undefined && { data }),
  };

  res.status(statusCode).json(responseBody);
}
