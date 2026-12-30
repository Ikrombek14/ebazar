// EGASI: Samandar
// Shartnoma: docs/API.md -> "Buyurtmalar" bo'limi. Javob formatini o'zgartirmang!
import { Router } from "express";
import { prisma } from "../db.js";
import { requireAuth, requireSeller } from "../middleware/auth.js";
import { notifyNewOrder } from "../telegram.js";

const router = Router();

const MAX_INT = 2147483647; // bazadagi int ustunining eng katta qiymati

// Qaysi statusdan qaysi statusga o'tish mumkin
const NEXT_STATUS = {
  new: ["shipping", "cancelled"],
  shipping: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

const newestFirst = [{ createdAt: "desc" }, { id: "desc" }];

// index.js dagi xato ushlagich buni { error: message } qilib qaytaradi
const httpError = (status, message) => Object.assign(new Error(message), { status });

const isId = (n) => Number.isInteger(n) && n > 0 && n <= MAX_INT;

function requireBuyer(req, res, next) {
  if (req.user.role !== "buyer") throw httpError(403, "Faqat xaridor buyurtma bera oladi");
  next();
}

// Bazadagi yozuvni docs/API.md dagi "Buyurtma" obyektiga aylantiradi
function toOrder(order) {
  return {
    id: order.id,
    status: order.status,
    customerName: order.customerName,
    phone: order.phone,
    address: order.address,
    total: order.total,
    items: order.items.map(({ productId, title, price, quantity }) => ({
      productId,
      title,
      price,
      quantity,
    })),
    createdAt: order.createdAt,
  };
}

function readText(value, label) {
  const text = typeof value === "string" ? value.trim() : "";
  if (!text) throw httpError(400, `${label} kiritilmagan`);
  return text;
}

function readPhone(value) {
  const phone = readText(value, "Telefon").replace(/[\s()-]/g, "");
  if (!/^\+998\d{9}$/.test(phone)) {
    throw httpError(400, "Telefon +998901234567 ko'rinishida bo'lishi kerak");
  }
  return phone;
}

// Bitta mahsulot ikki marta kelsa, soni qo'shiladi
function readItems(items) {
  if (!Array.isArray(items) || items.length === 0) throw httpError(400, "Savat bo'sh");

  const quantities = new Map();
  for (const item of items) {
    if (!isId(item?.productId)) throw httpError(400, "productId noto'g'ri");
    if (!isId(item.quantity)) throw httpError(400, "Mahsulot soni noto'g'ri");
    quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
  }

  // Doim bir xil tartib: bir vaqtda kelgan buyurtmalar bazada bir-birini bloklab qo'ymaydi
  return [...quantities]
    .map(([productId, quantity]) => ({ productId, quantity }))
    .sort((a, b) => a.productId - b.productId);
}

// POST /orders — xaridor
router.post("/", requireAuth, requireBuyer, async (req, res) => {
  const body = req.body ?? {};
  const customerName = readText(body.customerName, "Ism");
  const phone = readPhone(body.phone);
  const address = readText(body.address, "Manzil");
  const cart = readItems(body.items);

  // Hammasi bitta tranzaksiyada: biror joyda xato bo'lsa, stock ham joyiga qaytadi
  const order = await prisma.$transaction(async (tx) => {
    const products = await tx.product.findMany({
      where: { id: { in: cart.map((item) => item.productId) } },
    });
    const byId = new Map(products.map((product) => [product.id, product]));

    const items = cart.map(({ productId, quantity }) => {
      const product = byId.get(productId);
      if (!product) throw httpError(404, `Mahsulot topilmadi (id: ${productId})`);
      if (product.stock < quantity) {
        throw httpError(400, `"${product.title}" yetarli emas, omborda ${product.stock} ta bor`);
      }
      return { productId, title: product.title, price: product.price, quantity };
    });

    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    if (total > MAX_INT) throw httpError(400, "Buyurtma summasi juda katta");

    // "stock >= quantity" sharti: oxirgi mahsulotni ikki kishi bir vaqtda ololmaydi
    for (const { productId, title, quantity } of items) {
      const { count } = await tx.product.updateMany({
        where: { id: productId, stock: { gte: quantity } },
        data: { stock: { decrement: quantity } },
      });
      if (count === 0) throw httpError(400, `"${title}" yetarli emas`);
    }

    return tx.order.create({
      data: {
        buyerId: req.user.id,
        customerName,
        phone,
        address,
        total,
        status: "new",
        items: { create: items },
      },
      include: { items: true },
    });
  });

  const result = toOrder(order);
  res.status(201).json(result);
  notifyNewOrder(result); // javobni kuttirmaymiz
});

// GET /orders/my — xaridor
router.get("/my", requireAuth, requireBuyer, async (req, res) => {
  const orders = await prisma.order.findMany({
    where: { buyerId: req.user.id },
    include: { items: true },
    orderBy: newestFirst,
  });
  res.json(orders.map(toOrder));
});

// GET /orders/seller — sotuvchi (admin hammasini ko'radi)
router.get("/seller", requireAuth, requireSeller, async (req, res) => {
  const where =
    req.user.role === "admin" ? {} : { items: { some: { product: { sellerId: req.user.id } } } };
  const orders = await prisma.order.findMany({
    where,
    include: { items: true },
    orderBy: newestFirst,
  });
  res.json(orders.map(toOrder));
});

// PATCH /orders/:id/status — sotuvchi
router.patch("/:id/status", requireAuth, requireSeller, async (req, res) => {
  const id = Number(req.params.id);
  if (!isId(id)) throw httpError(404, "Buyurtma topilmadi");

  const status = req.body?.status;
  if (typeof status !== "string" || !Object.hasOwn(NEXT_STATUS, status)) {
    throw httpError(400, "Status noto'g'ri");
  }

  const order = await prisma.$transaction(async (tx) => {
    const current = await tx.order.findUnique({
      where: { id },
      include: { items: { include: { product: true } } },
    });
    if (!current) throw httpError(404, "Buyurtma topilmadi");

    const isOwner = current.items.some((item) => item.product.sellerId === req.user.id);
    if (!isOwner && req.user.role !== "admin") {
      throw httpError(403, "Bu buyurtmada sizning mahsulotingiz yo'q");
    }
    if (!NEXT_STATUS[current.status].includes(status)) {
      throw httpError(400, `Statusni "${current.status}" dan "${status}" ga o'zgartirib bo'lmaydi`);
    }

    // Shu orada boshqa so'rov statusni o'zgartirgan bo'lsa, count 0 bo'ladi
    const { count } = await tx.order.updateMany({
      where: { id, status: current.status },
      data: { status },
    });
    if (count === 0) throw httpError(400, "Status hozirgina o'zgardi, sahifani yangilang");

    // Bekor qilinsa, mahsulotlar omborga qaytadi
    if (status === "cancelled") {
      const items = [...current.items].sort((a, b) => a.productId - b.productId);
      for (const { productId, quantity } of items) {
        await tx.product.update({
          where: { id: productId },
          data: { stock: { increment: quantity } },
        });
      }
    }

    return { ...current, status };
  });

  res.json(toOrder(order));
});

export default router;
