// Shartnoma: docs/API.md -> "Kategoriyalar" bo'limi.
import { Router } from "express";
import { prisma } from "../db.js";

const router = Router();

router.get("/", async (req, res) => {
  const categories = await prisma.category.findMany({
    select: { id: true, name: true, slug: true },
    orderBy: { id: "asc" },
  });
  res.json(categories);
});

export default router;
