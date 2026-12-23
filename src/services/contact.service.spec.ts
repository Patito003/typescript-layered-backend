import { describe, it, expect, vi, beforeEach, Mocked } from "vitest";

import { ContactService } from "./contact.service";
import { IContactRepository } from "../interfaces/contact.interface";
import { IClientRepository } from "../interfaces/client.interface";
import { AppError } from "../errors/app.error";

describe("ContactService", () => {
  let contactRepository: Mocked<IContactRepository>;
  let clientRepository: Mocked<IClientRepository>;
  let contactService: ContactService;

  const mockDate = new Date("2026-01-01T00:00:00.000Z");

  const mockClient = {
    id: "client-1",
    name: "Acme Corp",
    createdAt: mockDate,
    updatedAt: mockDate,
    contacts: [],
  };

  const mockContact = {
    id: "contact-1",
    name: "John Doe",
    email: "john@acme.com",
    clientId: "client-1",
    client: {
      id: "client-1",
      name: "Acme Corp",
    },
    createdAt: mockDate,
    updatedAt: mockDate,
  };

  beforeEach(() => {
    contactRepository = {
      findAll: vi.fn(),
      findById: vi.fn(),
      findByEmail: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

    clientRepository = {
      findAll: vi.fn(),
      findById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

    contactService = new ContactService(contactRepository, clientRepository);
  });

  describe("listAll", () => {
    it("should return all mapped contacts", async () => {
      contactRepository.findAll.mockResolvedValue([mockContact]);

      const result = await contactService.listAll();

      expect(contactRepository.findAll).toHaveBeenCalledOnce();
      expect(result).toEqual([
        {
          id: mockContact.id,
          name: mockContact.name,
          email: mockContact.email,
          client: mockContact.client,
        },
      ]);
    });
  });

  describe("listById", () => {
    it("should return a contact when found", async () => {
      contactRepository.findById.mockResolvedValue(mockContact);

      const result = await contactService.listById("contact-1");

      expect(result).toEqual({
        id: mockContact.id,
        name: mockContact.name,
        email: mockContact.email,
        client: mockContact.client,
      });
    });

    it("should throw 404 AppError when contact is not found", async () => {
      contactRepository.findById.mockResolvedValue(null);

      await expect(
        contactService.listById("non-existent"),
      ).rejects.toMatchObject({
        message: "Contact not found",
        statusCode: 404,
      });
    });
  });

  describe("create", () => {
    it("should create a contact linked to an existing client", async () => {
      contactRepository.findByEmail.mockResolvedValue(null);
      clientRepository.findById.mockResolvedValue(mockClient);
      contactRepository.create.mockResolvedValue(mockContact);

      const result = await contactService.create({
        name: "John Doe",
        email: "john@acme.com",
        clientId: "client-1",
      });

      expect(clientRepository.findById).toHaveBeenCalledWith("client-1");
      expect(contactRepository.create).toHaveBeenCalledWith({
        name: "John Doe",
        email: "john@acme.com",
        clientId: "client-1",
      });
      expect(result).toEqual({
        id: mockContact.id,
        name: mockContact.name,
        email: mockContact.email,
        client: mockContact.client,
        createdAt: mockDate,
      });
    });

    it("should create a contact with null clientId when not provided", async () => {
      const standaloneContact = {
        ...mockContact,
        clientId: null,
        client: null,
      };
      contactRepository.findByEmail.mockResolvedValue(null);
      contactRepository.create.mockResolvedValue(standaloneContact);

      const result = await contactService.create({
        name: "John Doe",
        email: "john@acme.com",
      });

      expect(clientRepository.findById).not.toHaveBeenCalled();
      expect(contactRepository.create).toHaveBeenCalledWith({
        name: "John Doe",
        email: "john@acme.com",
        clientId: null,
      });
      expect(result.client).toBeNull();
    });

    it("should throw 409 AppError when email is already in use", async () => {
      contactRepository.findByEmail.mockResolvedValue(mockContact);

      await expect(
        contactService.create({
          name: "Another User",
          email: "john@acme.com",
        }),
      ).rejects.toMatchObject({
        message: "Email already in use",
        statusCode: 409,
      });
      expect(contactRepository.create).not.toHaveBeenCalled();
    });

    it("should throw 404 AppError when provided clientId does not exist", async () => {
      contactRepository.findByEmail.mockResolvedValue(null);
      clientRepository.findById.mockResolvedValue(null);

      await expect(
        contactService.create({
          name: "John Doe",
          email: "john@acme.com",
          clientId: "invalid-client",
        }),
      ).rejects.toMatchObject({
        message: "Client not found",
        statusCode: 404,
      });
      expect(contactRepository.create).not.toHaveBeenCalled();
    });
  });

  describe("update", () => {
    it("should update contact fields when valid", async () => {
      const updated = {
        ...mockContact,
        name: "Jane Doe",
        email: "jane@acme.com",
      };
      contactRepository.findById.mockResolvedValue(mockContact);
      contactRepository.findByEmail.mockResolvedValue(null);
      clientRepository.findById.mockResolvedValue(mockClient);
      contactRepository.update.mockResolvedValue(updated);

      const result = await contactService.update("contact-1", {
        name: "Jane Doe",
        email: "jane@acme.com",
        clientId: "client-1",
      });

      expect(contactRepository.update).toHaveBeenCalledWith("contact-1", {
        name: "Jane Doe",
        email: "jane@acme.com",
        clientId: "client-1",
      });
      expect(result).toEqual({
        id: updated.id,
        name: "Jane Doe",
        email: "jane@acme.com",
        client: updated.client,
        updatedAt: mockDate,
      });
    });

    it("should skip duplicate email check when email did not change", async () => {
      contactRepository.findById.mockResolvedValue(mockContact);
      contactRepository.update.mockResolvedValue(mockContact);

      await contactService.update("contact-1", {
        email: mockContact.email,
      });

      expect(contactRepository.findByEmail).not.toHaveBeenCalled();
      expect(contactRepository.update).toHaveBeenCalledOnce();
    });

    it("should throw 404 AppError when contact does not exist", async () => {
      contactRepository.findById.mockResolvedValue(null);

      await expect(
        contactService.update("non-existent", { name: "Jane" }),
      ).rejects.toMatchObject({
        message: "Contact not found",
        statusCode: 404,
      });
      expect(contactRepository.update).not.toHaveBeenCalled();
    });

    it("should throw 409 AppError when new email belongs to another contact", async () => {
      contactRepository.findById.mockResolvedValue(mockContact);
      contactRepository.findByEmail.mockResolvedValue({
        ...mockContact,
        id: "contact-2",
        email: "taken@acme.com",
      });

      await expect(
        contactService.update("contact-1", { email: "taken@acme.com" }),
      ).rejects.toMatchObject({
        message: "Email already in use",
        statusCode: 409,
      });
      expect(contactRepository.update).not.toHaveBeenCalled();
    });

    it("should throw 404 AppError when new clientId does not exist", async () => {
      contactRepository.findById.mockResolvedValue(mockContact);
      clientRepository.findById.mockResolvedValue(null);

      await expect(
        contactService.update("contact-1", { clientId: "invalid-client" }),
      ).rejects.toMatchObject({
        message: "Client not found",
        statusCode: 404,
      });
      expect(contactRepository.update).not.toHaveBeenCalled();
    });
  });

  describe("delete", () => {
    it("should delete the contact when found", async () => {
      contactRepository.findById.mockResolvedValue(mockContact);
      contactRepository.delete.mockResolvedValue(undefined);

      await contactService.delete("contact-1");

      expect(contactRepository.delete).toHaveBeenCalledWith("contact-1");
    });

    it("should throw 404 AppError when contact does not exist", async () => {
      contactRepository.findById.mockResolvedValue(null);

      await expect(contactService.delete("non-existent")).rejects.toThrow(
        AppError,
      );
      expect(contactRepository.delete).not.toHaveBeenCalled();
    });
  });
});
