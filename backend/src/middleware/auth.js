// EGASI: Abdulloh
// requireAuth  — Authorization: Bearer <token> ni tekshiradi, req.user ga {id, role} qo'yadi
// requireSeller — req.user.role === "seller" yoki "admin" bo'lmasa 403 qaytaradi
// Qoida: docs/API.md dagi javob formatiga amal qiling.

export function requireAuth(req, res, next) {
  // TODO(Abdulloh): JWT tekshiruvi
  res.status(501).json({ error: "requireAuth hali yozilmagan" });
}

export function requireSeller(req, res, next) {
  // TODO(Abdulloh): rol tekshiruvi
  res.status(501).json({ error: "requireSeller hali yozilmagan" });
}
