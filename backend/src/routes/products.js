// EGASI: Muzaffar
// Shartnoma: docs/API.md -> "Mahsulotlar" bo'limi. Javob formatini o'zgartirmang!
import { Router } from "express";

const router = Router();
const todo = (req, res) => res.status(501).json({ error: "Hali yozilmagan" });

router.get("/", todo); // ?category=&search=
router.get("/mine", todo); // sotuvchining o'z mahsulotlari
router.get("/:id", todo);
router.post("/", todo); // faqat sotuvchi, multipart (rasm)
router.put("/:id", todo); // faqat sotuvchi
router.delete("/:id", todo); // faqat sotuvchi

export default router;
