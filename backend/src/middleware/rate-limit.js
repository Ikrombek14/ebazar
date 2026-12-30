// Oddiy xotiradagi rate-limit (qo'shimcha kutubxonasiz, SECURITY.md talabi).
// Har IP uchun belgilangan vaqt oralig'ida nechta so'rovga ruxsat beriladi.

export function rateLimit({ windowMs = 10 * 60 * 1000, max = 10 } = {}) {
  const hits = new Map();

  return function limit(req, res, next) {
    const key = req.ip || req.socket?.remoteAddress || "unknown";
    const now = Date.now();
    let entry = hits.get(key);

    if (!entry || now >= entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }

    entry.count += 1;
    if (entry.count > max) {
      const seconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.set("Retry-After", String(seconds));
      return res.status(429).json({ error: "Juda ko'p so'rov yuborildi, biroz kuting" });
    }

    // Eski IP'larni vaqti-vaqti bilan tozalab turamiz (xotira o'sib ketmasligi uchun)
    if (hits.size > 5000) {
      for (const [ip, value] of hits) if (now >= value.resetAt) hits.delete(ip);
    }
    next();
  };
}
