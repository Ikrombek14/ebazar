// EGASI: Muzaffar
// Shartnoma: docs/API.md -> "Mahsulotlar" bo'limi. Javob formatini o'zgartirmang!
import { unlink } from "node:fs/promises";
import { Router } from "express";
import { prisma } from "../db.js";
import { requireAuth, requireSeller } from "../middleware/auth.js";
import { uploadImage, uploadsUrl } from "../middleware/upload.js";

const router = Router();

const MAX_INT = 2147483647; // bazadagi int ustunining eng katta qiymati
const INCLUDE = {
  category: { select: { id: true, name: true } },
  seller: { select: { id: true, name: true } },
};
const newestFirst = [{ createdAt: "desc" }, { id: "desc" }];

const httpError = (status, message) => Object.assign(new Error(message), { status });
const isId = (n) => Number.isInteger(n) && n > 0 && n <= MAX_INT;

function parseIntStrict(value) {
  if (typeof value === "number") return Number.isInteger(value) ? value : NaN;
  if (typeof value !== "string") return NaN;
  const text = value.trim();
  if (!/^-?\d+$/.test(text)) return NaN;
  return Number(text);
}

// Bazadagi yozuvni docs/API.md dagi "Mahsulot" obyektiga aylantiradi (ortiqcha maydon yo'q)
function toProduct(product) {
  return {
    id: product.id,
    title: product.title,
    description: product.description,
    price: product.price,
    stock: product.stock,
    image: product.image,
    category: { id: product.category.id, name: product.category.name },
    seller: { id: product.seller.id, name: product.seller.name },
    createdAt: product.createdAt,
  };
}

function readTitle(value) {
  const title = typeof value === "string" ? value.trim() : "";
  if (!title) throw httpError(400, "Mahsulot nomi (title) kiritilmagan");
  return title;
}

function readPrice(value) {
  const price = parseIntStrict(value);
  if (!Number.isInteger(price) || price <= 0 || price > MAX_INT) {
    throw httpError(400, "Narx (price) 0 dan katta butun son bo'lishi kerak");
  }
  return price;
}

function readStock(value) {
  const stock = parseIntStrict(value);
  if (!Number.isInteger(stock) || stock < 0 || stock > MAX_INT) {
    throw httpError(400, "Ombor miqdori (stock) manfiy bo'lmagan butun son bo'lishi kerak");
  }
  return stock;
}

function readDescription(value) {
  if (typeof value !== "string") throw httpError(400, "Tavsif (description) matn bo'lishi kerak");
  return value.trim();
}

async function readCategoryId(value) {
  const categoryId = parseIntStrict(value);
  if (!isId(categoryId)) throw httpError(400, "Kategoriya (categoryId) noto'g'ri");
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    select: { id: true },
  });
  if (!category) throw httpError(400, "Kategoriya topilmadi");
  return categoryId;
}

// Multer xatolarini doim 400 { error: "..." } ko'rinishiga keltiradi
function uploadSingle(req, res, next) {
  uploadImage(req, res, (err) => {
    if (!err) return next();
    if (err.name === "MulterError") {
      const message =
        err.code === "LIMIT_FILE_SIZE"
          ? "Rasm hajmi 5 MB dan oshmasligi kerak"
          : "Rasm yuklashda xatolik";
      return next(httpError(400, message));
    }
    return next(err.status ? err : httpError(400, "Rasm yuklashda xatolik"));
  });
}

// PUT JSON bilan ham, multipart bilan ham ishlashi uchun faqat multipart da multer ishlaydi
function uploadIfMultipart(req, res, next) {
  if (!req.headers["content-type"]?.includes("multipart/form-data")) return next();
  return uploadSingle(req, res, next);
}

// Validatsiya xato bo'lsa, diskka yozilgan yangi (lekin bazaga kirmagan) faylni tozalaydi
async function removeNewFile(file) {
  if (!file?.path) return;
  await unlink(file.path).catch(() => {});
}

function checkOwner(product, user) {
  if (user.role !== "admin" && product.sellerId !== user.id) {
    throw httpError(403, "Bu mahsulot sizga tegishli emas");
  }
}

// GET /products?category=&search=
router.get("/", async (req, res) => {
  const where = {};

  if (req.query.category !== undefined && req.query.category !== "") {
    const categoryId = parseIntStrict(req.query.category);
    if (!isId(categoryId)) throw httpError(400, "category parametri noto'g'ri");
    where.categoryId = categoryId;
  }

  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  if (search) where.title = { contains: search, mode: "insensitive" };

  const products = await prisma.product.findMany({
    where,
    include: INCLUDE,
    orderBy: newestFirst,
  });
  res.json(products.map(toProduct));
});

// GET /products/mine — sotuvchining o'z mahsulotlari (/:id dan OLDIN turishi shart)
router.get("/mine", requireAuth, requireSeller, async (req, res) => {
  const products = await prisma.product.findMany({
    where: { sellerId: req.user.id },
    include: INCLUDE,
    orderBy: newestFirst,
  });
  res.json(products.map(toProduct));
});

// GET /products/:id
router.get("/:id", async (req, res) => {
  const id = parseIntStrict(req.params.id);
  if (!isId(id)) throw httpError(404, "Mahsulot topilmadi");

  const product = await prisma.product.findUnique({ where: { id }, include: INCLUDE });
  if (!product) throw httpError(404, "Mahsulot topilmadi");
  res.json(toProduct(product));
});

// POST /products — sotuvchi, multipart (rasm majburiy)
router.post("/", requireAuth, requireSeller, uploadSingle, async (req, res) => {
  try {
    const body = req.body ?? {};
    const image = req.file ? uploadsUrl(req.file.filename) : null;
    if (!image) throw httpError(400, "Mahsulot rasmi (image fayli) yuklanishi kerak");

    const data = {
      title: readTitle(body.title),
      description: body.description === undefined ? "" : readDescription(body.description),
      price: readPrice(body.price),
      stock: body.stock === undefined || body.stock === "" ? 0 : readStock(body.stock),
      categoryId: await readCategoryId(body.categoryId),
      image,
      sellerId: req.user.id,
    };

    const product = await prisma.product.create({ data, include: INCLUDE });
    res.status(201).json(toProduct(product));
  } catch (err) {
    await removeNewFile(req.file);
    throw err;
  }
});

// PUT /products/:id — sotuvchi (faqat o'z mahsuloti, admin hammasini); maydonlar ixtiyoriy
router.put("/:id", requireAuth, requireSeller, uploadIfMultipart, async (req, res) => {
  try {
    const id = parseIntStrict(req.params.id);
    if (!isId(id)) throw httpError(404, "Mahsulot topilmadi");

    const existing = await prisma.product.findUnique({
      where: { id },
      select: { id: true, sellerId: true },
    });
    if (!existing) throw httpError(404, "Mahsulot topilmadi");
    checkOwner(existing, req.user);

    const body = req.body ?? {};
    const data = {};
    if (body.title !== undefined) data.title = readTitle(body.title);
    if (body.description !== undefined) data.description = readDescription(body.description);
    if (body.price !== undefined) data.price = readPrice(body.price);
    if (body.stock !== undefined) data.stock = readStock(body.stock);
    if (body.categoryId !== undefined) data.categoryId = await readCategoryId(body.categoryId);
    if (req.file) data.image = uploadsUrl(req.file.filename);

    const product = await prisma.product.update({ where: { id }, data, include: INCLUDE });
    res.json(toProduct(product));
  } catch (err) {
    await removeNewFile(req.file);
    throw err;
  }
});

// DELETE /products/:id — sotuvchi (faqat o'z mahsuloti, admin hammasini)
router.delete("/:id", requireAuth, requireSeller, async (req, res) => {
  const id = parseIntStrict(req.params.id);
  if (!isId(id)) throw httpError(404, "Mahsulot topilmadi");

  const existing = await prisma.product.findUnique({
    where: { id },
    select: { id: true, sellerId: true },
  });
  if (!existing) throw httpError(404, "Mahsulot topilmadi");
  checkOwner(existing, req.user);

  try {
    await prisma.product.delete({ where: { id } });
  } catch (err) {
    if (err?.code === "P2025") throw httpError(404, "Mahsulot topilmadi");
    if (err?.code === "P2003") {
      throw httpError(400, "Bu mahsulot buyurtmalarda ishlatilgan, o'chirib bo'lmaydi");
    }
    throw err;
  }
  res.json({ ok: true });
});

// Xato javobi doim { error: "..." }; ichki xato (SQL, stack, URL) mijozga chiqmaydi (SECURITY S5)
router.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status || (err.name === "MulterError" ? 400 : 500);
  res.status(status).json({ error: status >= 500 ? "Server xatosi" : err.message });
});

export default router;
