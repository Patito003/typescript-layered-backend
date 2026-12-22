import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

import { AuthRequest } from "../interfaces/auth.interface";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not defined in the environment variables");
}

const authenticateToken = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return null;
  }

  try {
    const userDecoded = jwt.verify(token, JWT_SECRET);

    if (typeof userDecoded === "string") {
      return null;
    }

    req.user = userDecoded;
    next();
  } catch (error) {
    return null;
  }
};

const validateUser = (req: Request, res: Response, next: NextFunction): any => {
  const user = req.body;

  if (!user) {
    return null;
  }

  if (!user?.id) {
    return null;
  }
  if (typeof user.id !== "string") {
    return null;
  }

  if (!user?.email) {
    return null;
  }
  if (typeof user.email !== "string") {
    return null;
  }

  if (!user?.password) {
    return null;
  }
  if (typeof user.password !== "string") {
    return null;
  }

  next();
};

export { authenticateToken, validateUser };
