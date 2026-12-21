# Baza sxemasi (PostgreSQL + Prisma) — egasi: Abdulloh

Abdulloh shu jadvallarni Prisma'da yozadi (`backend/prisma/schema.prisma`). Nomlarni o'zgartirmang, chunki API shartnomasi shularga tayanadi.

| Jadval | Maydonlar |
|---|---|
| `users` | id, name, phone (unique), passwordHash, role (`buyer`/`seller`/`admin`), createdAt |
| `categories` | id, name, slug (unique) |
| `products` | id, title, description, price (int), stock (int), image, categoryId → categories, sellerId → users, createdAt |
| `orders` | id, buyerId → users, customerName, phone, address, total (int), status (`new`/`shipping`/`delivered`/`cancelled`), createdAt |
| `order_items` | id, orderId → orders, productId → products, title, price (int), quantity (int) |

`order_items.title` va `price` buyurtma paytidagi qiymat sifatida saqlanadi (keyin mahsulot narxi o'zgarsa ham eski buyurtma buzilmaydi).

**Seed** (`npm run seed`): 5 ta kategoriya, 1 ta sotuvchi (`+998900000001` / `123456`), 1 ta xaridor (`+998900000002` / `123456`), 1 ta admin (`+998900000003` / `123456`), 40 ta mahsulot (har kategoriyada 8 tadan, korzinka.uz asosida).
