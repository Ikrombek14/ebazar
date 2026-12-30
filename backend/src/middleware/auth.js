// EGASI: Abdulloh
// requireAuth   — Authorization: Bearer <token> ni tekshiradi, req.user ga {id, role} qo'yadi
// requireSeller — requireAuth'dan keyin turadi; rol "seller" yoki "admin" bo'lmasa 403 qaytaradi
// signToken     — register va login uchun token yaratadi
// Misol: router.post("/", requireAuth, requireSeller, handler)
import "dotenv/config";
import jwt from "jsonwebtoken";

const secret = process.env.JWT_SECRET;
if (!secret) {
  throw new Error("JWT_SECRET yo'q: .env.example dan nusxa olib, backend/.env ni to'ldiring");
}

export function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, secret, { expiresIn: "7d" });
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  try {
    const { id, role } = jwt.verify(token, secret, { algorithms: ["HS256"] });
    req.user = { id, role };
  } catch {
    return res.status(401).json({ error: "Token yo'q yoki eskirgan" });
  }
  next();
}

export function requireSeller(req, res, next) {
  if (!["seller", "admin"].includes(req.user?.role)) {
    return res.status(403).json({ error: "Bu amal faqat sotuvchilar uchun" });
  }
  next();
}
