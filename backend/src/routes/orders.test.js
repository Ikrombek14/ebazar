// Buyurtmalar integratsion testlari ( PostgreSQL kerak ): node --test src/routes/orders.test.js
// Faqat o'zi yaratgan yozuvlarni o'chiradi, seed ma'lumotiga tegmaydi.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import express from "express";

process.env.JWT_SECRET ??= "orders-test-secret-key";
const { prisma } = await import("../db.js");
const { signToken } = await import("../middleware/auth.js");
const { default: orderRoutes } = await import("./orders.js");

const suffix = String(Date.now());
const sellerPhone = `+99891${suffix.slice(-7)}`;
const buyerPhone = `+99892${suffix.slice(-7)}`;
const otherPhone = `+99893${suffix.slice(-7)}`;

let server, base, seller, buyer, other, category, product, sellerToken, buyerToken, otherToken;

async function call(method, path, { body, token } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: {
      ...(body && { "Content-Type": "application/json" }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
}

before(async () => {
  const app = express();
  app.use(express.json());
  app.use("/api/orders", orderRoutes);
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    res.status(err.status || 500).json({ error: err.status ? err.message : "Server xatosi" });
  });
  server = app.listen(0);
  await once(server, "listening");
  base = `http://127.0.0.1:${server.address().port}`;

  const hash = "$2a$10$abcdefghijklmnopqrstuu1234567890abcdefghijklmnopqrstu";
  seller = await prisma.user.create({ data: { name: "Test Sotuvchi", phone: sellerPhone, passwordHash: hash, role: "seller" } });
  buyer = await prisma.user.create({ data: { name: "Test Xaridor", phone: buyerPhone, passwordHash: hash, role: "buyer" } });
  other = await prisma.user.create({ data: { name: "Boshqa Sotuvchi", phone: otherPhone, passwordHash: hash, role: "seller" } });
  category = await prisma.category.create({ data: { name: "Test Kat", slug: `test-kat-${suffix}` } });
  product = await prisma.product.create({
    data: { title: "Test Tovar", price: 12000, stock: 5, image: "/uploads/test.webp", categoryId: category.id, sellerId: seller.id },
  });

  sellerToken = signToken(seller);
  buyerToken = signToken(buyer);
  otherToken = signToken(other);
});

after(async () => {
  server?.close();
  const orders = await prisma.order.findMany({ where: { buyerId: buyer.id }, select: { id: true } });
  await prisma.orderItem.deleteMany({ where: { orderId: { in: orders.map((o) => o.id) } } });
  await prisma.order.deleteMany({ where: { buyerId: buyer.id } });
  await prisma.product.deleteMany({ where: { id: product.id } });
  await prisma.category.deleteMany({ where: { id: category.id } });
  await prisma.user.deleteMany({ where: { id: { in: [seller.id, buyer.id, other.id] } } });
  await prisma.$disconnect();
});

const orderBody = (quantity = 2) => ({
  customerName: "Ali Valiyev",
  phone: "+998901234567",
  address: "Toshkent",
  items: [{ productId: product.id, quantity }],
});

test("POST /orders: narx bazadan olinadi, stock kamayadi, xato javobi { error }", async () => {
  const noAuth = await call("POST", "/api/orders", { body: orderBody() });
  assert.equal(noAuth.status, 401);
  assert.deepEqual(Object.keys(noAuth.data), ["error"]);

  const forbidden = await call("POST", "/api/orders", { body: orderBody(), token: sellerToken });
  assert.equal(forbidden.status, 403);

  const tooMany = await call("POST", "/api/orders", { body: orderBody(99), token: buyerToken });
  assert.equal(tooMany.status, 400);
  assert.deepEqual(Object.keys(tooMany.data), ["error"]);

  const created = await call("POST", "/api/orders", {
    body: { ...orderBody(), items: [{ productId: product.id, quantity: 2, price: 1 }] },
    token: buyerToken,
  });
  assert.equal(created.status, 201);
  assert.equal(created.data.total, 24000); // mijoz yuborgan price=1 ga ishonilmaydi
  assert.equal(created.data.status, "new");
  assert.equal(created.data.items[0].price, 12000);

  const fresh = await prisma.product.findUniqueOrThrow({ where: { id: product.id } });
  assert.equal(fresh.stock, 3);

  const my = await call("GET", "/api/orders/my", { token: buyerToken });
  assert.equal(my.status, 200);
  assert.ok(my.data.some((o) => o.id === created.data.id));

  const sellerList = await call("GET", "/api/orders/seller", { token: sellerToken });
  assert.ok(sellerList.data.some((o) => o.id === created.data.id));

  const shipped = await call("PATCH", `/api/orders/${created.data.id}/status`, {
    body: { status: "shipping" },
    token: sellerToken,
  });
  assert.equal(shipped.status, 200);
  assert.equal(shipped.data.status, "shipping");

  const wrongOwner = await call("PATCH", `/api/orders/${created.data.id}/status`, {
    body: { status: "delivered" },
    token: otherToken,
  });
  assert.equal(wrongOwner.status, 403);

  const delivered = await call("PATCH", `/api/orders/${created.data.id}/status`, {
    body: { status: "delivered" },
    token: sellerToken,
  });
  assert.equal(delivered.status, 200);
  assert.equal(delivered.data.status, "delivered");

  const badTransition = await call("PATCH", `/api/orders/${created.data.id}/status`, {
    body: { status: "cancelled" },
    token: sellerToken,
  });
  assert.equal(badTransition.status, 400);
});

test("Bekor qilingan buyurtma omborni qaytaradi", async () => {
  const created = await call("POST", "/api/orders", { body: orderBody(1), token: buyerToken });
  assert.equal(created.status, 201);
  assert.equal((await prisma.product.findUniqueOrThrow({ where: { id: product.id } })).stock, 2);

  const cancelled = await call("PATCH", `/api/orders/${created.data.id}/status`, {
    body: { status: "cancelled" },
    token: sellerToken,
  });
  assert.equal(cancelled.status, 200);
  assert.equal(cancelled.data.status, "cancelled");
  assert.equal((await prisma.product.findUniqueOrThrow({ where: { id: product.id } })).stock, 3);
});
