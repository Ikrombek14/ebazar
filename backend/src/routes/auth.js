// EGASI: Abdulloh
// Shartnoma: docs/API.md -> "Auth" bo'limi. Javob formatini o'zgartirmang!
import { Router } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../db.js";
import { requireAuth, signToken } from "../middleware/auth.js";

const router = Router();

const publicUser = ({ id, name, phone, role }) => ({ id, name, phone, role });

// "+998 90 123-45-67" -> "+998901234567"
const cleanPhone = (phone) => String(phone ?? "").replace(/[\s()-]/g, "");

function findRegisterError({ name, phone, password, role }) {
  if (typeof name !== "string" || !name.trim()) return "Ismingizni kiriting";
  if (!/^\+998\d{9}$/.test(phone)) return "Telefon raqamini +998901234567 ko'rinishida kiriting";
  if (typeof password !== "string" || password.length < 6) return "Parol kamida 6 ta belgidan iborat bo'lsin";
  if (role !== "buyer" && role !== "seller") return "Rol faqat buyer yoki seller bo'lishi mumkin";
  return null;
}

router.post("/register", async (req, res) => {
  const { name, password, role = "buyer" } = req.body ?? {};
  const phone = cleanPhone(req.body?.phone);

  const error = findRegisterError({ name, phone, password, role });
  if (error) return res.status(400).json({ error });

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({ data: { name: name.trim(), phone, role, passwordHash } });
    res.status(201).json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    if (err.code !== "P2002") throw err; // P2002 — bunday telefon bazada bor
    res.status(400).json({ error: "Bu telefon raqami ro'yxatdan o'tgan" });
  }
});

router.post("/login", async (req, res) => {
  const { phone, password } = req.body ?? {};
  const user = await prisma.user.findUnique({ where: { phone: cleanPhone(phone) } });
  const passwordOk = user && (await bcrypt.compare(String(password ?? ""), user.passwordHash));
  if (!passwordOk) return res.status(401).json({ error: "Telefon yoki parol noto'g'ri" });

  res.json({ token: signToken(user), user: publicUser(user) });
});

router.get("/me", requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) return res.status(401).json({ error: "Token yo'q yoki eskirgan" });
  res.json(publicUser(user));
});

export default router;
