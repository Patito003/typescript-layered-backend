import { prisma } from "../prisma";

import { RegisterDto } from "../dtos/auth.dto";
import { IUserRepository } from "../interfaces/user.interface";
import { UserModel } from "../models/user.model";

export class UserRepository implements IUserRepository {
  async findByEmail(email: string): Promise<UserModel | null> {
    return prisma.user.findUnique({
      where: { email },
    });
  }

  async create(data: RegisterDto): Promise<UserModel> {
    return prisma.user.create({
      data: {
        name: data.name ?? null,
        email: data.email,
        password: data.password,
      },
    });
  }
}
