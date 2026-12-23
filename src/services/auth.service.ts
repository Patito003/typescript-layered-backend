import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import { RegisterDto, LoginDto, LoginResponseDto } from "../dtos/auth.dto";
import { IUserRepository } from "../interfaces/user.interface";
import { AppError } from "../errors/app.error";

export class AuthService {
  constructor(private readonly userRepository: IUserRepository) {}

  async register(data: RegisterDto): Promise<void> {
    const existingUser = await this.userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new AppError("Email already in use", 409);
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    await this.userRepository.create({
      ...data,
      password: hashedPassword,
    });
  }

  async login(data: LoginDto): Promise<LoginResponseDto> {
    const user = await this.userRepository.findByEmail(data.email);
    if (!user) {
      throw new AppError("Invalid credentials", 401);
    }

    const isMatch = await bcrypt.compare(data.password, user.password);
    if (!isMatch) {
      throw new AppError("Invalid credentials", 401);
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new Error("JWT_SECRET is not defined");
    }

    const userPayload = { id: user.id, email: user.email, name: user.name };

    const token = jwt.sign(userPayload, jwtSecret, {
      expiresIn: "7d", // 30 (seconds) - m (minutes) - h (hours) - d (days) - y (years)
    });

    return { token };
  }
}
