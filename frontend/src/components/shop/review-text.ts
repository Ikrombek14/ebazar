// Namuna katalogidagi sharhlar 21 ta tayyor iboradan iborat; shu yerda uz va ru tarjimasi.
// Haqiqiy sharh kelsa (bu ro'yxatda yo'q), yozilganicha ko'rsatiladi.
import type { Lang } from "@/lib/i18n";

const TEXT: Record<string, { uz: string; ru: string }> = {
  "Would not recommend!": { uz: "Tavsiya qilmayman!", ru: "Не рекомендую!" },
  "Very satisfied!": { uz: "Juda mamnunman!", ru: "Очень доволен покупкой!" },
  "Highly impressed!": { uz: "Juda yoqdi!", ru: "Отличное впечатление!" },
  "Great product!": { uz: "Zo'r mahsulot!", ru: "Отличный товар!" },
  "Awesome product!": { uz: "Ajoyib mahsulot!", ru: "Потрясающий товар!" },
  "Poor quality!": { uz: "Sifati past!", ru: "Плохое качество!" },
  "Would buy again!": { uz: "Yana sotib olaman!", ru: "Куплю ещё раз!" },
  "Very dissatisfied!": { uz: "Umuman yoqmadi!", ru: "Совсем не понравилось!" },
  "Very unhappy with my purchase!": { uz: "Xariddan noroziman!", ru: "Покупка не порадовала!" },
  "Very disappointed!": { uz: "Hafsalam pir bo'ldi!", ru: "Большое разочарование!" },
  "Fast shipping!": { uz: "Tez jo'natishdi!", ru: "Быстрая отправка!" },
  "Not as described!": { uz: "Tavsifga mos emas!", ru: "Не соответствует описанию!" },
  "Very happy with my purchase!": { uz: "Xariddan juda xursandman!", ru: "Покупка очень порадовала!" },
  "Great value for money!": { uz: "Narxiga arziydi!", ru: "Отлично за свои деньги!" },
  "Highly recommended!": { uz: "Albatta tavsiya qilaman!", ru: "Очень рекомендую!" },
  "Excellent quality!": { uz: "Sifati a'lo!", ru: "Превосходное качество!" },
  "Waste of money!": { uz: "Pulga achinaman!", ru: "Зря потраченные деньги!" },
  "Very pleased!": { uz: "Ko'nglimdagidek!", ru: "Всё понравилось!" },
  "Not worth the price!": { uz: "Narxiga arzimaydi!", ru: "Не стоит своих денег!" },
  "Disappointing product!": { uz: "Kutganimdek chiqmadi!", ru: "Товар не оправдал ожиданий!" },
  "Would not buy again!": { uz: "Boshqa olmayman!", ru: "Больше не куплю!" },
};

export const reviewText = (text: string, lang: Lang) => (lang === "en" ? text : TEXT[text]?.[lang]) ?? text;
