import { Request, Response, NextFunction } from "express";

import { sendSuccess } from "../helpers/response.helper";
import { AuthService } from "../services/auth.service";
import { RegisterDto, LoginDto } from "../dtos/auth.dto";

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

  // POST /api/auth/login
  login = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const payload = req.body as LoginDto;
      const result = await this.authService.login(payload);

      sendSuccess(res, 200, result, "Login successful");
    } catch (error) {
      next(error);
    }
  };
}