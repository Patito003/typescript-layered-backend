import { Response, NextFunction } from "express";

import { AuthRequest } from "../interfaces/auth.interface";
import { sendSuccess } from "../helpers/response.helper";
import { ContactService } from "../services/contact.service";
import { CreateContactDto, UpdateContactDto } from "../dtos/contact.dto";

export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  // GET /api/contacts
  getAll = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const contacts = await this.contactService.listAll();
      sendSuccess(res, 200, contacts);
    } catch (error) {
      next(error);
    }
  };

  // GET /api/contacts/:id
  getById = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const id = req.params?.id as string;
      const contact = await this.contactService.listById(id);

      sendSuccess(res, 200, contact);
    } catch (error) {
      next(error);
    }
  };

  // POST /api/contacts
  create = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const payload = req.body as CreateContactDto;
      const contact = await this.contactService.create(payload);

      sendSuccess(res, 201, contact, "Contact created successfully");
    } catch (error) {
      next(error);
    }
  };

  // PUT /api/contacts/:id
  update = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const id = req.params?.id as string;
      const payload = req.body as UpdateContactDto;
      const contact = await this.contactService.update(id, payload);

      sendSuccess(res, 200, contact, "Contact updated successfully");
    } catch (error) {
      next(error);
    }
  };

  // DELETE /api/contacts/:id
  delete = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const id = req.params?.id as string;
      await this.contactService.delete(id);

      sendSuccess(res, 204, null, "Contact deleted successfully");
    } catch (error) {
      next(error);
    }
  };
}
