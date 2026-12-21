// EGASI: Abdulloh
// Bazaga ulanish. Prisma client faqat shu yerdan olinadi:
//   import { prisma } from "../db.js";
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL yo'q: .env.example dan nusxa olib, backend/.env ni to'ldiring");
}

export const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
