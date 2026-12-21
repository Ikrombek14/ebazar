import "dotenv/config";
import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.js";
import categoryRoutes from "./routes/categories.js";
import productRoutes from "./routes/products.js";
import orderRoutes from "./routes/orders.js";

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000" }));
app.use(express.json());
app.use("/uploads", express.static("uploads"));

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes); // Abdulloh
app.use("/api/categories", categoryRoutes); // Muzaffar
app.use("/api/products", productRoutes); // Muzaffar
app.use("/api/orders", orderRoutes); // Samandar

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || "Server xatosi" });
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Ebazar API: http://localhost:${port}`));
