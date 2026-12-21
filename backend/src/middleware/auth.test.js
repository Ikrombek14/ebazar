// Auth testlari. Ishga tushirish (backend/ ichida): node --test
// Bazaga vaqtinchalik foydalanuvchilar qo'shadi va oxirida faqat o'shalarni o'chiradi.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import express from "express";
import jwt from "jsonwebtoken";

process.env.JWT_SECRET ??= "test-uchun-maxfiy-satr";
const { prisma } = await import("../db.js");
const { requireAuth, requireSeller, signToken } = await import("./auth.js");
const { default: authRoutes } = await import("../routes/auth.js");

const randomPhone = () => `+99800${String(Math.floor(Math.random() * 1e7)).padStart(7, "0")}`;
const buyer = { name: "Test Xaridor", phone: randomPhone(), password: "123456", role: "buyer" };
const seller = { name: "Test Sotuvchi", phone: randomPhone(), password: "123456", role: "seller" };
const pretty = (phone) => phone.replace(/^(\+998)(\d{2})(\d{3})(\d{2})(\d{2})$/, "$1 ($2) $3-$4-$5");

let server, base;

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
  app.use("/api/auth", authRoutes);
  app.get("/sotuvchi", requireAuth, requireSeller, (req, res) => res.json(req.user));
  server = app.listen(0);
  await once(server, "listening");
  base = `http://localhost:${server.address().port}`;
});

after(async () => {
  await prisma.user.deleteMany({ where: { phone: { in: [buyer.phone, seller.phone] } } });
  await prisma.$disconnect();
  server.close();
});

test("register: 201, { token, user } va parol ochiq saqlanmaydi", async () => {
  const { status, data } = await call("POST", "/api/auth/register", { body: buyer });
  assert.equal(status, 201);
  assert.deepEqual(Object.keys(data).sort(), ["token", "user"]);
  const { id, ...rest } = data.user;
  assert.equal(typeof id, "number");
  assert.deepEqual(rest, { name: buyer.name, phone: buyer.phone, role: "buyer" });

  const saved = await prisma.user.findUnique({ where: { phone: buyer.phone } });
  assert.notEqual(saved.passwordHash, buyer.password);
});

test("register: bir telefon ikki marta o'tmaydi", async () => {
  const { status, data } = await call("POST", "/api/auth/register", { body: { ...buyer, phone: pretty(buyer.phone) } });
  assert.equal(status, 400);
  assert.equal(data.error, "Bu telefon raqami ro'yxatdan o'tgan");
});

test("register: noto'g'ri ma'lumot 400 va { error } qaytaradi", async () => {
  const wrong = [
    undefined,
    {},
    { ...seller, name: "   " },
    { ...seller, phone: "901234567" },
    { ...seller, password: "12345" },
    { ...seller, password: 123456 },
    { ...seller, role: "admin" },
  ];
  for (const body of wrong) {
    const { status, data } = await call("POST", "/api/auth/register", { body });
    assert.equal(status, 400, JSON.stringify(body));
    assert.deepEqual(Object.keys(data), ["error"]);
  }
});

test("login: to'g'ri parol bilan kiradi, telefon probel bilan yozilsa ham", async () => {
  for (const phone of [buyer.phone, pretty(buyer.phone)]) {
    const { status, data } = await call("POST", "/api/auth/login", { body: { phone, password: buyer.password } });
    assert.equal(status, 200);
    assert.deepEqual(Object.keys(data).sort(), ["token", "user"]);
    assert.equal(data.user.phone, buyer.phone);
    assert.equal("passwordHash" in data.user, false);
  }
});

test("login: xato parol, notanish telefon va bo'sh so'rov 401 qaytaradi", async () => {
  const wrong = [{ phone: buyer.phone, password: "xato-parol" }, { phone: randomPhone(), password: "123456" }, {}, undefined];
  for (const body of wrong) {
    const { status, data } = await call("POST", "/api/auth/login", { body });
    assert.equal(status, 401, JSON.stringify(body));
    assert.deepEqual(data, { error: "Telefon yoki parol noto'g'ri" });
  }
});

test("me: token egasini qaytaradi", async () => {
  const { data: session } = await call("POST", "/api/auth/login", { body: buyer });
  const { status, data } = await call("GET", "/api/auth/me", { token: session.token });
  assert.equal(status, 200);
  assert.deepEqual(data, session.user);
});

test("me: yaroqsiz tokenlar 401 qaytaradi", async () => {
  const payload = { id: 1, role: "admin" };
  const tokens = [
    undefined,
    "bema'ni",
    jwt.sign(payload, "boshqa-maxfiy-satr"),
    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: -1 }),
    jwt.sign(payload, "", { algorithm: "none" }),
    signToken({ id: 2147483647, role: "buyer" }), // bazada yo'q foydalanuvchi
  ];
  for (const token of tokens) {
    const { status, data } = await call("GET", "/api/auth/me", { token });
    assert.equal(status, 401, token);
    assert.deepEqual(data, { error: "Token yo'q yoki eskirgan" });
  }
});

test("requireSeller: xaridorga 403, sotuvchi va adminga ruxsat", async () => {
  const { data: session } = await call("POST", "/api/auth/register", { body: seller });
  assert.equal((await call("GET", "/sotuvchi")).status, 401);
  assert.equal((await call("GET", "/sotuvchi", { token: signToken({ id: 1, role: "buyer" }) })).status, 403);
  assert.equal((await call("GET", "/sotuvchi", { token: signToken({ id: 1, role: "admin" }) })).status, 200);
  assert.deepEqual((await call("GET", "/sotuvchi", { token: session.token })).data, { id: session.user.id, role: "seller" });
});
