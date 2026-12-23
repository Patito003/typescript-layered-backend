import bcrypt from "bcrypt";

import { RegisterDto } from "../dtos/auth.dto";
import { IUserRepository } from "../interfaces/user.interface";
import { AppError } from "../errors/app.error";
import { sanitizeText } from "../helpers/sanitize.helper";

export class AuthService {
  constructor(private readonly userRepository: IUserRepository) {}

  async register(data: RegisterDto): Promise<void> {
    const existingUser = await this.userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new AppError("Email already in use", 409);
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const sanitizedName = data?.name ? sanitizeText(data.name) : undefined;

    await this.userRepository.create({
      name: sanitizedName,
      email: data.email,
      password: hashedPassword,
    });
  }
}
