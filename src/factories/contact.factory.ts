import { ContactRepository } from "../repositories/contact.repository";
import { ClientRepository } from "../repositories/client.repository";
import { ContactService } from "../services/contact.service";
import { ContactController } from "../controllers/contact.controller";

export const makeContactController = () => {
  const contactRepository = new ContactRepository();
  const clientRepository = new ClientRepository();
  const contactService = new ContactService(contactRepository, clientRepository);

  return new ContactController(contactService);
};