import "dotenv/config";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.js";
import categoryRoutes from "./routes/categories.js";
import productRoutes from "./routes/products.js";
import orderRoutes from "./routes/orders.js";
import { rateLimit } from "./middleware/rate-limit.js";

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000" }));
app.use(express.json({ limit: "1mb" }));
app.use("/uploads", express.static(fileURLToPath(new URL("../uploads/", import.meta.url))));

// Brute-force to'sig'i: docs/SECURITY.md (10 daqiqada 10 ta)
const authLimit = rateLimit({ windowMs: 10 * 60 * 1000, max: 10 });
const orderLimit = rateLimit({ windowMs: 10 * 60 * 1000, max: 10 });

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.use("/api/auth", authLimit, authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderLimit, orderRoutes);

app.use("/api", (req, res) => res.status(404).json({ error: "Topilmadi" }));

// Xato javobi doim { error: "..." }; ichki ma'lumot (SQL, stack, URL) sizmaydi (SECURITY S5)
app.use((err, req, res, next) => {
  const status = err.status || (err.name === "MulterError" ? 400 : 500);
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? "Server xatosi" : err.message });
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Ebazar API: http://localhost:${port}`));
