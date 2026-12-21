# Ebazar API shartnomasi

> Bu fayl — frontend va backend o'rtasidagi **kelishuv**. Backend aynan shu formatda javob qaytaradi, frontend aynan shunga ishonadi.
> O'zgartirish kerak bo'lsa: avval guruhda kelishiladi, keyin shu fayl PR orqali yangilanadi.

- Asosiy manzil (lokal): `http://localhost:4000/api`
- Barcha javoblar JSON.
- Xato javobi doim: `{ "error": "Xabar matni" }`
- Himoyalangan so'rovlar sarlavhasi: `Authorization: Bearer <token>`
- Narxlar so'mda, butun son (`price: 125000`).

| Status | Ma'nosi |
|---|---|
| 200 / 201 | OK / yaratildi |
| 400 | Noto'g'ri ma'lumot |
| 401 | Token yo'q yoki eskirgan |
| 403 | Ruxsat yo'q (masalan, xaridor mahsulot qo'shmoqchi) |
| 404 | Topilmadi |

---

## Auth — egasi: Abdulloh

### `POST /auth/register`
```json
// so'rov
{ "name": "Ali Valiyev", "phone": "+998901234567", "password": "123456", "role": "buyer" }
// role: "buyer" | "seller"  (admin faqat seed orqali)

// javob 201
{ "token": "eyJ...", "user": { "id": 1, "name": "Ali Valiyev", "phone": "+998901234567", "role": "buyer" } }
```

### `POST /auth/login`
```json
// so'rov
{ "phone": "+998901234567", "password": "123456" }
// javob 200 — register bilan bir xil: { token, user }
// xato 401: { "error": "Telefon yoki parol noto'g'ri" }
```

### `GET /auth/me` 🔒
```json
{ "id": 1, "name": "Ali Valiyev", "phone": "+998901234567", "role": "buyer" }
```

---

## Kategoriyalar — egasi: Muzaffar

### `GET /categories`
```json
[ { "id": 1, "name": "Elektronika", "slug": "elektronika" } ]
```

## Mahsulotlar — egasi: Muzaffar

Mahsulot obyekti (hamma joyda bir xil):
```json
{
  "id": 10,
  "title": "Samsung Galaxy A55",
  "description": "8/256 GB, qora",
  "price": 4500000,
  "stock": 12,
  "image": "/uploads/a55.jpg",
  "category": { "id": 1, "name": "Elektronika" },
  "seller": { "id": 3, "name": "Texno Do'kon" },
  "createdAt": "2026-12-22T09:00:00.000Z"
}
```

### `GET /products?category=1&search=samsung`
Ikkala parametr ixtiyoriy. Javob: `[ Mahsulot, ... ]`

### `GET /products/:id`
Javob: `Mahsulot` yoki 404.

### `GET /products/mine` 🔒 sotuvchi
Sotuvchining o'z mahsulotlari: `[ Mahsulot, ... ]`

### `POST /products` 🔒 sotuvchi
`multipart/form-data`: `title`, `description`, `price`, `stock`, `categoryId`, `image` (fayl).
Javob 201: `Mahsulot`

### `PUT /products/:id` 🔒 sotuvchi (faqat o'z mahsuloti)
`POST` bilan bir xil maydonlar, hammasi ixtiyoriy. Javob: `Mahsulot`

### `DELETE /products/:id` 🔒 sotuvchi (faqat o'z mahsuloti)
Javob: `{ "ok": true }`

---

## Buyurtmalar — egasi: Samandar

Buyurtma obyekti:
```json
{
  "id": 55,
  "status": "new",
  "customerName": "Ali Valiyev",
  "phone": "+998901234567",
  "address": "Toshkent, Chilonzor 5-kvartal",
  "total": 9000000,
  "items": [
    { "productId": 10, "title": "Samsung Galaxy A55", "price": 4500000, "quantity": 2 }
  ],
  "createdAt": "2026-12-22T12:00:00.000Z"
}
```
`status`: `"new"` (yangi) → `"shipping"` (yo'lda) → `"delivered"` (yetkazildi) yoki `"cancelled"`.

### `POST /orders` 🔒 xaridor
```json
// so'rov
{
  "customerName": "Ali Valiyev",
  "phone": "+998901234567",
  "address": "Toshkent, Chilonzor 5-kvartal",
  "items": [ { "productId": 10, "quantity": 2 } ]
}
// javob 201: Buyurtma
```
Narxni backend bazadan oladi (frontend yuborgan narxga ishonilmaydi). `stock` kamaytiriladi.

### `GET /orders/my` 🔒 xaridor
`[ Buyurtma, ... ]` — eng yangisi birinchi.

### `GET /orders/seller` 🔒 sotuvchi
Ichida shu sotuvchining mahsuloti bor buyurtmalar: `[ Buyurtma, ... ]`

### `PATCH /orders/:id/status` 🔒 sotuvchi
```json
{ "status": "shipping" }
```
Javob: `Buyurtma`
