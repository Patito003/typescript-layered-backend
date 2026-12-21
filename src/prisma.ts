import { PrismaClient } from '@prisma/client';

// Qual o melhor padrao pra exportar? deafault ou const e export {}

const prisma = new PrismaClient();

export default prisma;