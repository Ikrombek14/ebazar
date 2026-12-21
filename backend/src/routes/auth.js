// EGASI: Abdulloh
// Shartnoma: docs/API.md -> "Auth" bo'limi. Javob formatini o'zgartirmang!
import { Router } from "express";

const router = Router();
const todo = (req, res) => res.status(501).json({ error: "Hali yozilmagan" });

router.post("/register", todo);
router.post("/login", todo);
router.get("/me", todo);

export default router;
