// EGASI: Samandar
// Shartnoma: docs/API.md -> "Buyurtmalar" bo'limi. Javob formatini o'zgartirmang!
import { Router } from "express";

const router = Router();
const todo = (req, res) => res.status(501).json({ error: "Hali yozilmagan" });

router.post("/", todo); // xaridor
router.get("/my", todo); // xaridor
router.get("/seller", todo); // sotuvchi
router.patch("/:id/status", todo); // sotuvchi

export default router;
