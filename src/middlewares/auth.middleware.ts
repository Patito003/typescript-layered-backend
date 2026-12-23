import { Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

import { env } from "../config/env";
import { AppError } from "../errors/app.error";
import { AuthRequest } from "../interfaces/auth.interface";

export const authenticate = (
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return next(new AppError("Authentication token is required", 401));
  }

  const parts = authHeader.split(" ");
  if (parts.length !== 2 || !/^Bearer$/i.test(parts[0]) || !parts[1]) {
    return next(new AppError("Invalid authorization format", 401));
  }

  const [, token] = parts;

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload | string;

    if (typeof decoded === "string" || typeof decoded.id !== "string") {
      return next(new AppError("Invalid token payload", 401));
    }

    req.user = { id: decoded.id };
    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return next(new AppError("Token expired", 401));
    }

    return next(new AppError("Invalid token", 401));
  }
};