import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

import { sendSuccess } from "../helpers/response.helper";
import { AuthService } from "../services/auth.service";
import { RegisterDto } from "../dtos/auth.dto";

const Users: any[] = [];

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // POST /api/auth/register
  register = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const payload = req.body as RegisterDto;
      await this.authService.register(payload);

      sendSuccess(res, 201, null, "User created successfully");
    } catch (error) {
      next(error);
    }
  };

  // POST /api/login
  login = async (req: Request, res: Response): Promise<Response> => {
    const JWT_SECRET = process.env.JWT_SECRET;

    if (!JWT_SECRET) {
      throw new Error("JWT_SECRET is not defined in the environment variables");
    }
    const { email } = req.body;

    const user = Users.find((u: any) => u.email === email);

    const userPayload = { id: user?.id, name: user?.name };
    const token = jwt.sign(userPayload, JWT_SECRET, { expiresIn: "7d" }); // 30 (seconds) - m (minutes) - h (hours) - d (days) - y (years)

    return res.status(200).json({ message: "Login successful", token });
  };
}
