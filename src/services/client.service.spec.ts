import { describe, it, expect, vi, beforeEach, Mocked } from "vitest";

import { ClientService } from "./client.service";
import { IClientRepository } from "../interfaces/client.interface";
import { AppError } from "../errors/app.error";

describe("ClientService", () => {
  let clientRepository: Mocked<IClientRepository>;
  let clientService: ClientService;

  const mockDate = new Date("2026-01-01T00:00:00.000Z");

  const mockClient = {
    id: "client-1",
    name: "Acme Corp",
    createdAt: mockDate,
    updatedAt: mockDate,
    contacts: [
      {
        id: "contact-1",
        name: "John Doe",
        email: "john@acme.com",
      },
    ],
  };

  beforeEach(() => {
    clientRepository = {
      findAll: vi.fn(),
      findById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

    clientService = new ClientService(clientRepository);
  });

  describe("listAll", () => {
    it("should return paginated clients and metadata", async () => {
      clientRepository.findAll.mockResolvedValue({
        items: [mockClient],
        total: 25,
      });

      const result = await clientService.listAll({ page: 1, limit: 10 });

      expect(clientRepository.findAll).toHaveBeenCalledWith(1, 10);
      expect(result).toEqual({
        items: [
          {
            id: mockClient.id,
            name: mockClient.name,
            contacts: mockClient.contacts,
          },
        ],
        meta: {
          page: 1,
          limit: 10,
          total: 25,
          totalPages: 3,
          hasNextPage: true,
          hasPrevPage: false,
        },
      });
    });

    it("should handle empty results correctly", async () => {
      clientRepository.findAll.mockResolvedValue({
        items: [],
        total: 0,
      });

      const result = await clientService.listAll({ page: 1, limit: 10 });

      expect(result.items).toEqual([]);
      expect(result.meta).toEqual({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPrevPage: false,
      });
    });
  });

  describe("listById", () => {
    it("should return a client when found", async () => {
      clientRepository.findById.mockResolvedValue(mockClient);

      const result = await clientService.listById("client-1");

      expect(clientRepository.findById).toHaveBeenCalledWith("client-1");
      expect(result).toEqual({
        id: "client-1",
        name: "Acme Corp",
      });
    });

    it("should throw 404 AppError when client is not found", async () => {
      clientRepository.findById.mockResolvedValue(null);

      await expect(clientService.listById("non-existent")).rejects.toThrow(
        AppError,
      );
      await expect(
        clientService.listById("non-existent"),
      ).rejects.toMatchObject({
        message: "Client not found",
        statusCode: 404,
      });
    });
  });

  describe("create", () => {
    it("should create and return a new client", async () => {
      clientRepository.create.mockResolvedValue(mockClient);

      const result = await clientService.create({ name: "Acme Corp" });

      expect(clientRepository.create).toHaveBeenCalledWith({
        name: "Acme Corp",
      });
      expect(result).toEqual({
        id: "client-1",
        name: "Acme Corp",
        createdAt: mockDate,
      });
    });
  });

  describe("update", () => {
    it("should update and return the client when found", async () => {
      const updatedClient = { ...mockClient, name: "Acme Updated" };
      clientRepository.findById.mockResolvedValue(mockClient);
      clientRepository.update.mockResolvedValue(updatedClient);

      const result = await clientService.update("client-1", {
        name: "Acme Updated",
      });

      expect(clientRepository.update).toHaveBeenCalledWith("client-1", {
        name: "Acme Updated",
      });
      expect(result).toEqual({
        id: "client-1",
        name: "Acme Updated",
        updatedAt: mockDate,
      });
    });

    it("should send an empty payload when no fields are provided", async () => {
      clientRepository.findById.mockResolvedValue(mockClient);
      clientRepository.update.mockResolvedValue(mockClient);

      await clientService.update("client-1", {});

      expect(clientRepository.update).toHaveBeenCalledWith("client-1", {});
    });

    it("should throw 404 AppError when client does not exist", async () => {
      clientRepository.findById.mockResolvedValue(null);

      await expect(
        clientService.update("non-existent", { name: "New Name" }),
      ).rejects.toMatchObject({
        message: "Client not found",
        statusCode: 404,
      });
      expect(clientRepository.update).not.toHaveBeenCalled();
    });
  });

  describe("delete", () => {
    it("should delete the client when found", async () => {
      clientRepository.findById.mockResolvedValue(mockClient);
      clientRepository.delete.mockResolvedValue(undefined);

      await clientService.delete("client-1");

      expect(clientRepository.delete).toHaveBeenCalledWith("client-1");
    });

    it("should throw 404 AppError when client does not exist", async () => {
      clientRepository.findById.mockResolvedValue(null);

      await expect(clientService.delete("non-existent")).rejects.toMatchObject({
        message: "Client not found",
        statusCode: 404,
      });
      expect(clientRepository.delete).not.toHaveBeenCalled();
    });
  });
});
