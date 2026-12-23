import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
  Mocked,
} from "vitest";

const { hashMock, compareMock, signMock } = vi.hoisted(() => ({
  hashMock: vi.fn(),
  compareMock: vi.fn(),
  signMock: vi.fn(),
}));

vi.mock("bcrypt", () => ({
  default: {
    hash: hashMock,
    compare: compareMock,
  },
}));

vi.mock("jsonwebtoken", () => ({
  default: {
    sign: signMock,
  },
}));

import { AuthService } from "./auth.service";
import { IUserRepository } from "../interfaces/user.interface";
import { AppError } from "../errors/app.error";

describe("AuthService", () => {
  let userRepository: Mocked<IUserRepository>;
  let authService: AuthService;

  const mockUser = {
    id: "user-1",
    name: "Paulo",
    email: "paulo@example.com",
    password: "hashed-password",
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
  };

  beforeEach(() => {
    vi.stubEnv("JWT_SECRET", "test-jwt-secret");

    userRepository = {
      findByEmail: vi.fn(),
      create: vi.fn(),
    };

    authService = new AuthService(userRepository);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  describe("register", () => {
    it("should hash password and create a new user", async () => {
      userRepository.findByEmail.mockResolvedValue(null);
      hashMock.mockResolvedValue("hashed-password");
      userRepository.create.mockResolvedValue(mockUser);

      await authService.register({
        name: "Paulo",
        email: "paulo@example.com",
        password: "plain-password",
      });

      expect(userRepository.findByEmail).toHaveBeenCalledWith(
        "paulo@example.com",
      );
      expect(hashMock).toHaveBeenCalledWith("plain-password", 10);
      expect(userRepository.create).toHaveBeenCalledWith({
        name: "Paulo",
        email: "paulo@example.com",
        password: "hashed-password",
      });
    });

    it("should throw 409 AppError when email is already registered", async () => {
      userRepository.findByEmail.mockResolvedValue(mockUser);

      await expect(
        authService.register({
          name: "Paulo",
          email: "paulo@example.com",
          password: "plain-password",
        }),
      ).rejects.toMatchObject({
        message: "Email already in use",
        statusCode: 409,
      });

      expect(hashMock).not.toHaveBeenCalled();
      expect(userRepository.create).not.toHaveBeenCalled();
    });
  });

  describe("login", () => {
    it("should return a signed JWT token when credentials are valid", async () => {
      userRepository.findByEmail.mockResolvedValue(mockUser);
      compareMock.mockResolvedValue(true);
      signMock.mockReturnValue("signed-jwt-token");

      const result = await authService.login({
        email: "paulo@example.com",
        password: "plain-password",
      });

      expect(compareMock).toHaveBeenCalledWith(
        "plain-password",
        "hashed-password",
      );
      expect(signMock).toHaveBeenCalledWith(
        {
          id: mockUser.id,
          email: mockUser.email,
          name: mockUser.name,
        },
        "test-jwt-secret",
        { expiresIn: "7d" },
      );
      expect(result).toEqual({ token: "signed-jwt-token" });
    });

    it("should throw 401 AppError when user is not found", async () => {
      userRepository.findByEmail.mockResolvedValue(null);

      await expect(
        authService.login({
          email: "unknown@example.com",
          password: "plain-password",
        }),
      ).rejects.toMatchObject({
        message: "Invalid credentials",
        statusCode: 401,
      });

      expect(compareMock).not.toHaveBeenCalled();
      expect(signMock).not.toHaveBeenCalled();
    });

    it("should throw 401 AppError when password does not match", async () => {
      userRepository.findByEmail.mockResolvedValue(mockUser);
      compareMock.mockResolvedValue(false);

      await expect(
        authService.login({
          email: "paulo@example.com",
          password: "wrong-password",
        }),
      ).rejects.toThrow(AppError);

      expect(signMock).not.toHaveBeenCalled();
    });

    it("should throw an error when JWT_SECRET is not defined", async () => {
      vi.stubEnv("JWT_SECRET", "");
      userRepository.findByEmail.mockResolvedValue(mockUser);
      compareMock.mockResolvedValue(true);

      await expect(
        authService.login({
          email: "paulo@example.com",
          password: "plain-password",
        }),
      ).rejects.toThrow("JWT_SECRET is not defined");
    });
  });
});
