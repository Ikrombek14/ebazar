// EGASI: Abdulloh
// `npm run seed`: seed-data.js dagi ma'lumotlarni bazaga yozadi, rasmlarni uploads/ ga ko'chiradi.
// Bemalol qayta ishga tushirsa bo'ladi: faqat yetishmayotganini qo'shadi, borini o'zgartirmaydi.
import { cp } from "node:fs/promises";
import bcrypt from "bcryptjs";
import { prisma } from "../src/db.js";
import { categories, products, users } from "./seed-data.js";

const TEST_PASSWORD = "123456"; // docs/DATABASE.md

async function seed() {
  await cp(new URL("./seed-images/", import.meta.url), new URL("../uploads/", import.meta.url), { recursive: true });

  const passwordHash = await bcrypt.hash(TEST_PASSWORD, 10);
  for (const user of users) {
    await prisma.user.upsert({ where: { phone: user.phone }, update: {}, create: { ...user, passwordHash } });
  }

  const categoryIds = {};
  for (const category of categories) {
    const { id } = await prisma.category.upsert({ where: { slug: category.slug }, update: {}, create: category });
    categoryIds[category.slug] = id;
  }

  const sellerPhone = users.find((user) => user.role === "seller").phone;
  const seller = await prisma.user.findUniqueOrThrow({ where: { phone: sellerPhone }, include: { products: true } });
  const existingTitles = new Set(seller.products.map((product) => product.title));
  const newProducts = products.filter((product) => !existingTitles.has(product.title));
  await prisma.product.createMany({
    data: newProducts.map(({ category, image, ...product }) => ({
      ...product,
      image: `/uploads/${image}`,
      categoryId: categoryIds[category],
      sellerId: seller.id,
    })),
  });

  console.log(`Tayyor: ${newProducts.length} ta yangi mahsulot qo'shildi, ${existingTitles.size} tasi oldindan bor edi.`);
}

try {
  await seed();
} finally {
  await prisma.$disconnect();
}
