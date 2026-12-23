import { UserRepository } from "../repositories/user.repository";
import { AuthService } from "../services/auth.service";
import { AuthController } from "../controllers/auth.controller";

export const makeAuthController = () => {
  const userRepository = new UserRepository();
  const authService = new AuthService(userRepository);
  return new AuthController(authService);
};