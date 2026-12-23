import { RegisterDto } from "../dtos/auth.dto";
import { UserModel } from "../models/user.model";

export interface IUserRepository {
  findByEmail(email: string): Promise<UserModel | null>;
  create(data: RegisterDto): Promise<UserModel>;
}
