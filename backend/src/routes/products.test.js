// DB'siz unit testlar: prisma metodlari xotiradagi stub bilan almashtiriladi.
// Ishga tushirish (backend/ ichida): node --test src/routes/products.test.js
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { readdir, unlink } from "node:fs/promises";
import { join } from "node:path";
import { once } from "node:events";
import express from "express";
import jwt from "jsonwebtoken";

process.env.JWT_SECRET ??= "products-test-secret-key";
process.env.DATABASE_URL ??= "postgresql://postgres:postgres@localhost:5432/ebazar_stub_only";

const { prisma } = await import("../db.js");
const { default: productRoutes } = await import("./products.js");
const { UPLOADS_DIR } = await import("../middleware/upload.js");

const SECRET = process.env.JWT_SECRET;
const tokenFor = (id, role) => jwt.sign({ id, role }, SECRET, { expiresIn: "1h" });
const adminToken = tokenFor(1, "admin");
const sellerToken = tokenFor(3, "seller");
const otherSellerToken = tokenFor(4, "seller");
const buyerToken = tokenFor(50, "buyer");

const categories = [
  { id: 1, name: "Elektronika", slug: "elektronika" },
  { id: 2, name: "Kiyim", slug: "kiyim" },
];

const seedRows = () =>
  new Map([
    [
      10,
      {
        id: 10,
        title: "Samsung Galaxy A55",
        description: "8/256 GB, qora",
        price: 4500000,
        stock: 12,
        image: "/uploads/a55.jpg",
        categoryId: 1,
        sellerId: 3,
        createdAt: new Date("2026-12-22T09:00:00.000Z"),
      },
    ],
    [
      11,
      {
        id: 11,
        title: "iPhone 15",
        description: "128 GB",
        price: 12000000,
        stock: 5,
        image: "/uploads/iphone.jpg",
        categoryId: 1,
        sellerId: 4,
        createdAt: new Date("2026-12-23T09:00:00.000Z"),
      },
    ],
  ]);

let rows = seedRows();
let nextId = 100;
const uploadedUrls = new Set();

// Ataylab ortiqcha maydonlar qo'shilgan yozuv — toProduct ularni kesishi kerak
function fullRow(row) {
  const category = categories.find((c) => c.id === row.categoryId);
  return {
    ...row,
    category: category ? { ...category } : null,
    seller: {
      id: row.sellerId,
      name: row.sellerId === 3 ? "Texno Do'kon" : `Sotuvchi ${row.sellerId}`,
      phone: "+998900000000",
      passwordHash: "secret-hash",
      role: "seller",
    },
  };
}

const originals = {};
function patchPrisma() {
  const methods = {
    "category.findUnique": async ({ where }) =>
      categories.find((c) => c.id === where.id) ?? null,
    "product.findMany": async ({ where = {} } = {}) => {
      let list = [...rows.values()];
      if (where.categoryId !== undefined) list = list.filter((r) => r.categoryId === where.categoryId);
      if (where.sellerId !== undefined) list = list.filter((r) => r.sellerId === where.sellerId);
      if (where.title?.contains) {
        const needle = where.title.contains.toLowerCase();
        list = list.filter((r) => r.title.toLowerCase().includes(needle));
      }
      return list.map(fullRow);
    },
    "product.findUnique": async ({ where }) => {
      const row = rows.get(where.id);
      return row ? fullRow(row) : null;
    },
    "product.create": async ({ data }) => {
      const id = nextId++;
      const row = { ...data, id, createdAt: new Date("2026-12-30T10:00:00.000Z") };
      rows.set(id, row);
      return fullRow(row);
    },
    "product.update": async ({ where, data }) => {
      const row = rows.get(where.id);
      Object.assign(row, data);
      return fullRow(row);
    },
    "product.delete": async ({ where }) => {
      const row = rows.get(where.id);
      rows.delete(where.id);
      return row;
    },
  };

  for (const [path, fn] of Object.entries(methods)) {
    const [model, method] = path.split(".");
    originals[path] = prisma[model][method];
    prisma[model][method] = fn;
  }
}

function restorePrisma() {
  for (const [path, fn] of Object.entries(originals)) {
    const [model, method] = path.split(".");
    prisma[model][method] = fn;
  }
}

function trackImage(url) {
  if (typeof url === "string" && url.startsWith("/uploads/")) {
    if (url !== "/uploads/a55.jpg" && url !== "/uploads/iphone.jpg") uploadedUrls.add(url);
  }
}

let server, base;

async function call(method, path, { token, body, form } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  let payload;
  if (form) {
    payload = form;
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }
  const res = await fetch(`${base}${path}`, { method, headers, body: payload });
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  return { status: res.status, data, raw: text };
}

function productForm(overrides = {}, imageFile = true) {
  const form = new FormData();
  const fields = {
    title: "Yangi telefon",
    description: "Yaxshi telefon",
    price: "2500000",
    stock: "7",
    categoryId: "1",
    ...overrides,
  };
  for (const [k, v] of Object.entries(fields)) {
    if (v !== undefined) form.append(k, String(v));
  }
  if (imageFile) {
    form.append(
      "image",
      new File([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13])], "rasm.png", {
        type: "image/png",
      })
    );
  }
  return form;
}

const EXPECTED_KEYS = [
  "category",
  "createdAt",
  "description",
  "id",
  "image",
  "price",
  "seller",
  "stock",
  "title",
].sort();

function assertContract(p) {
  assert.deepEqual(Object.keys(p).sort(), EXPECTED_KEYS);
  assert.deepEqual(Object.keys(p.category).sort(), ["id", "name"]);
  assert.deepEqual(Object.keys(p.seller).sort(), ["id", "name"]);
}

before(async () => {
  patchPrisma();
  const app = express();
  app.use(express.json({ limit: "1mb" }));
  app.use("/api/products", productRoutes);
  server = app.listen(0);
  await once(server, "listening");
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  restorePrisma();
  server?.close();
  await prisma.$disconnect();
  for (const url of uploadedUrls) {
    const filename = url.slice("/uploads/".length);
    if (!filename || filename.includes("..") || filename.includes("/")) continue;
    await unlink(join(UPLOADS_DIR, filename)).catch((err) => {
      if (err.code !== "ENOENT") console.error("Tozalash xatosi:", filename, err.code);
    });
  }
});

test("GET / — barcha mahsulotlar shartnoma shaklida, ortiqcha maydonsiz", async () => {
  const { status, data } = await call("GET", "/api/products");
  assert.equal(status, 200);
  assert.equal(data.length, 2);
  data.forEach(assertContract);
  assert.equal(data[0].seller.name, "Texno Do'kon");
});

test("GET / — category va search filtrlari", async () => {
  const byCategory = await call("GET", "/api/products?category=2");
  assert.deepEqual(byCategory.data, []);

  const filtered = await call("GET", "/api/products?category=1&search=SAMSUNG");
  assert.equal(filtered.status, 200);
  assert.equal(filtered.data.length, 1);
  assert.equal(filtered.data[0].id, 10);

  const badCategory = await call("GET", "/api/products?category=abc");
  assert.equal(badCategory.status, 400);
  assert.ok(badCategory.data.error);
});

test("GET /mine — /:id dan oldin ishlaydi va faqat o'z mahsulotlarini beradi", async () => {
  const own = await call("GET", "/api/products/mine", { token: sellerToken });
  assert.equal(own.status, 200);
  assert.equal(own.data.length, 1);
  assert.equal(own.data[0].seller.id, 3);
  own.data.forEach(assertContract);

  assert.equal((await call("GET", "/api/products/mine")).status, 401);
  assert.equal((await call("GET", "/api/products/mine", { token: buyerToken })).status, 403);
});

test("GET /:id — topilgan va topilmagan holatlar", async () => {
  const found = await call("GET", "/api/products/10");
  assert.equal(found.status, 200);
  assertContract(found.data);

  for (const id of ["9999", "abc", "-1"]) {
    const missing = await call("GET", `/api/products/${id}`);
    assert.equal(missing.status, 404);
    assert.deepEqual(Object.keys(missing.data), ["error"]);
  }
});

test("POST / — multipart rasm bilan 201 va to'g'ri image URL", async () => {
  const { status, data } = await call("POST", "/api/products", {
    token: sellerToken,
    form: productForm(),
  });
  assert.equal(status, 201, JSON.stringify(data));
  assertContract(data);
  assert.match(data.image, /^\/uploads\/.+\.png$/);
  assert.equal(data.price, 2500000);
  assert.equal(data.stock, 7);
  assert.equal(data.seller.id, 3);
  trackImage(data.image);
});

test("POST / — validatsiya: rasm yo'q, narx, stock, title, category xatolari 400", async () => {
  const badCases = [
    productForm({}, false),
    productForm({ price: "0" }),
    productForm({ price: "12.5" }),
    productForm({ price: "-100" }),
    productForm({ title: "   " }),
    productForm({ stock: "-1" }),
    productForm({ stock: "abc" }),
    productForm({ categoryId: "999" }),
    productForm({ categoryId: "" }),
  ];
  const filesBefore = (await readdir(UPLOADS_DIR)).length;
  for (const form of badCases) {
    const { status, data } = await call("POST", "/api/products", { token: sellerToken, form });
    assert.equal(status, 400, JSON.stringify(data));
    assert.deepEqual(Object.keys(data), ["error"]);
  }
  assert.equal((await readdir(UPLOADS_DIR)).length, filesBefore);

  const buyerTry = await call("POST", "/api/products", { token: buyerToken, form: productForm() });
  assert.equal(buyerTry.status, 403);

  const badType = productForm();
  badType.delete("image");
  badType.append("image", new File([Buffer.from("hi")], "a.txt", { type: "text/plain" }));
  const badMime = await call("POST", "/api/products", { token: sellerToken, form: badType });
  assert.equal(badMime.status, 400);
  assert.deepEqual(Object.keys(badMime.data), ["error"]);
});

test("PUT /:id — JSON bilan rasm saqlanadi, mulk huquqi va admin tekshiriladi", async () => {
  const updated = await call("PUT", "/api/products/10", {
    token: sellerToken,
    body: { price: 5000000 },
  });
  assert.equal(updated.status, 200, JSON.stringify(updated.data));
  assertContract(updated.data);
  assert.equal(updated.data.price, 5000000);
  assert.equal(updated.data.image, "/uploads/a55.jpg");
  assert.equal(updated.data.title, "Samsung Galaxy A55");

  const badPrice = await call("PUT", "/api/products/10", {
    token: sellerToken,
    body: { price: 0 },
  });
  assert.equal(badPrice.status, 400);

  const stranger = await call("PUT", "/api/products/10", {
    token: otherSellerToken,
    body: { price: 1 },
  });
  assert.equal(stranger.status, 403);

  const adminEdit = await call("PUT", "/api/products/10", {
    token: adminToken,
    body: { stock: 20 },
  });
  assert.equal(adminEdit.status, 200);
  assert.equal(adminEdit.data.stock, 20);

  const withNewImage = await call("PUT", "/api/products/10", {
    token: sellerToken,
    form: productForm({ price: "5100000" }),
  });
  assert.equal(withNewImage.status, 200);
  assert.match(withNewImage.data.image, /^\/uploads\/.+\.png$/);
  assert.notEqual(withNewImage.data.image, "/uploads/a55.jpg");
  trackImage(withNewImage.data.image);
});

test("DELETE /:id — faqat egasi yoki admin o'chiradi, { ok: true } qaytaradi", async () => {
  assert.equal((await call("DELETE", "/api/products/11", { token: sellerToken })).status, 403);
  assert.equal((await call("DELETE", "/api/products/999", { token: sellerToken })).status, 404);

  const ownDelete = await call("DELETE", "/api/products/11", { token: otherSellerToken });
  assert.equal(ownDelete.status, 200);
  assert.deepEqual(ownDelete.data, { ok: true });

  const adminDelete = await call("DELETE", "/api/products/10", { token: adminToken });
  assert.equal(adminDelete.status, 200);
  assert.deepEqual(adminDelete.data, { ok: true });
});

test("Upload cheklovi: 5 MB dan oshgan rasm 400 qaytaradi va fayl qoldirmaydi", async () => {
  const form = new FormData();
  form.append("title", "Katta rasm");
  form.append("price", "1000");
  form.append("categoryId", "1");
  form.append("image", new File([Buffer.alloc(5 * 1024 * 1024 + 1)], "katta.png", { type: "image/png" }));

  const filesBefore = (await readdir(UPLOADS_DIR)).length;
  const { status, data } = await call("POST", "/api/products", { token: sellerToken, form });
  assert.equal(status, 400, JSON.stringify(data));
  assert.deepEqual(data, { error: "Rasm hajmi 5 MB dan oshmasligi kerak" });
  assert.equal((await readdir(UPLOADS_DIR)).length, filesBefore);
});

test("Auth va so'rov parametrlari: tokensiz PUT/DELETE 401, category array 400", async () => {
  assert.equal((await call("PUT", "/api/products/100", { body: { price: 1 } })).status, 401);
  assert.equal((await call("DELETE", "/api/products/100")).status, 401);

  const filesBefore = (await readdir(UPLOADS_DIR)).length;
  const forbidden = await call("PUT", "/api/products/100", {
    token: otherSellerToken,
    form: productForm(),
  });
  assert.equal(forbidden.status, 403);
  assert.equal((await readdir(UPLOADS_DIR)).length, filesBefore);

  const badCategory = await call("GET", "/api/products?category=1&category=2");
  assert.equal(badCategory.status, 400);
  assert.deepEqual(Object.keys(badCategory.data), ["error"]);
});

test("Ichki bazaviy xato mijozga SQL/stack sizdirmaydi (500 Server xatosi)", async () => {
  const previous = prisma.product.findMany;
  prisma.product.findMany = async () => {
    throw new Error('SQL error: relation "products" postgresql://user:pass@secret-host:5432/db stack trace');
  };
  try {
    const { status, data, raw } = await call("GET", "/api/products");
    assert.equal(status, 500);
    assert.deepEqual(data, { error: "Server xatosi" });
    assert.ok(!raw.includes("postgresql://") && !raw.includes("relation"));
  } finally {
    prisma.product.findMany = previous;
  }
});
