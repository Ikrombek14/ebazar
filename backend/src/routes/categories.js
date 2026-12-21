// EGASI: Muzaffar
// Shartnoma: docs/API.md -> "Kategoriyalar" bo'limi. Javob formatini o'zgartirmang!
import { Router } from "express";

const router = Router();
const todo = (req, res) => res.status(501).json({ error: "Hali yozilmagan" });

router.get("/", todo);

export default router;
