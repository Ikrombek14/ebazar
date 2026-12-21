// EGASI: Samandar
// Yangi buyurtma tushganda Telegram botga xabar yuboradi.
// .env da TELEGRAM_BOT_TOKEN va TELEGRAM_CHAT_ID bo'lmasa, jim o'tib ketadi.
// Telegram ishlamasa ham buyurtma buzilmasligi kerak, shuning uchun bu funksiya hech qachon xato otmaydi.

const som = (n) => `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ")} so'm`;

function orderText(order) {
  const items = order.items.map(
    (item) => `• ${item.title} — ${item.quantity} x ${som(item.price)}`
  );
  return [
    `🛒 Yangi buyurtma #${order.id}`,
    "",
    `👤 ${order.customerName}`,
    `📞 ${order.phone}`,
    `📍 ${order.address}`,
    "",
    ...items,
    "",
    `💰 Jami: ${som(order.total)}`,
  ]
    .join("\n")
    .slice(0, 4096); // Telegram xabarining eng katta uzunligi
}

export async function notifyNewOrder(order) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: orderText(order) }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.error(`Telegram xabari yuborilmadi: status ${res.status}`);
  } catch (err) {
    console.error(`Telegram xabari yuborilmadi: ${err.message}`);
  }
}
