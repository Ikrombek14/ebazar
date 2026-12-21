// Boshlang'ich ma'lumotlar. Bazaga `npm run seed` yozadi.
// Nom, narx va rasmlar korzinka.uz katalogidan (2026-12-21). `stock` sonlari sinov uchun o'ylab topilgan.
// Yangi mahsulot: rasmini seed-images/ ga soling, pastga bir qator qo'shing, `npm run seed` ni qayta ishga tushiring.

export const users = [
  { name: "Ebazar Market", phone: "+998900000001", role: "seller" },
  { name: "Ali Valiyev", phone: "+998900000002", role: "buyer" },
  { name: "Admin", phone: "+998900000003", role: "admin" },
];

export const categories = [
  { slug: "meva-sabzavot", name: "Meva va sabzavotlar" },
  { slug: "sut-tuxum", name: "Sut mahsulotlari va tuxum" },
  { slug: "gosht-baliq", name: "Go'sht va baliq" },
  { slug: "ichimliklar", name: "Ichimliklar" },
  { slug: "shirinlik-gazak", name: "Shirinliklar va gazaklar" },
];

export const products = [
  // Meva va sabzavotlar
  { category: "meva-sabzavot", title: "Nok, 1 kg", price: 14990, stock: 40, image: "nok.webp", description: "Xitoydan keltirilgan nok. Narx 1 kg uchun." },
  { category: "meva-sabzavot", title: "Apelsin, 1 kg", price: 16990, stock: 60, image: "apelsin.webp", description: "Eron apelsini. Narx 1 kg uchun." },
  { category: "meva-sabzavot", title: "Shoxda pomidor, 1 kg", price: 19990, stock: 50, image: "pomidor.webp", description: "O'zbekistonda yetishtirilgan pomidor, shoxi bilan. Narx 1 kg uchun." },
  { category: "meva-sabzavot", title: "Avokado Xass, 1 dona", price: 16990, stock: 25, image: "avokado.webp", description: "Xass navli avokado. Narx 1 dona uchun." },
  { category: "meva-sabzavot", title: "Kivi, 1 kg", price: 22990, stock: 30, image: "kivi.webp", description: "Xitoydan keltirilgan yashil kivi. Narx 1 kg uchun." },
  { category: "meva-sabzavot", title: "Qizil olma Aport, 1 kg", price: 32990, stock: 45, image: "olma.webp", description: "Xitoydan keltirilgan Aport navli qizil olma. Narx 1 kg uchun." },
  { category: "meva-sabzavot", title: "Qizil pomelo, 1 kg", price: 28890, stock: 20, image: "pomelo.webp", description: "Ichi qizil pomelo. Narx 1 kg uchun." },
  { category: "meva-sabzavot", title: "Ajdaho mevasi, 1 dona", price: 22990, stock: 15, image: "ajdaho-mevasi.webp", description: "Ichi oq ajdaho mevasi (pitaya). Narx 1 dona uchun." },

  // Sut mahsulotlari va tuxum
  { category: "sut-tuxum", title: "Tovuq tuxumi, 15 dona", price: 25990, stock: 40, image: "tuxum.webp", description: "Bir qutida 15 dona tovuq tuxumi." },
  { category: "sut-tuxum", title: "Sut Milka 3,2%, 1 l", price: 10990, stock: 50, image: "sut.webp", description: "Ultrapasterizatsiyalangan sigir suti, yog'liligi 3,2%." },
  { category: "sut-tuxum", title: "Qatiq 3,2%, 900 ml", price: 13990, stock: 35, image: "qatiq.webp", description: "Yog'liligi 3,2% bo'lgan qatiq." },
  { category: "sut-tuxum", title: "Yunoncha yogurt, limonli maffin, 125 g", price: 11990, stock: 60, image: "yogurt.webp", description: "Limonli maffin ta'mli yunoncha yogurt." },
  { category: "sut-tuxum", title: "Oltermanni pishlog'i, 500 g", price: 69990, stock: 18, image: "oltermanni.webp", description: "Valio Oltermanni yarim qattiq pishlog'i." },
  { category: "sut-tuxum", title: "Chechil pishlog'i Alsafi, 200 g", price: 31990, stock: 22, image: "suluguni.webp", description: "Alsafi suluguni pishlog'i, chechil turi." },
  { category: "sut-tuxum", title: "Komo Kantri pishlog'i, 200 g", price: 29990, stock: 26, image: "komo.webp", description: "Yarim qattiq pishloq." },
  { category: "sut-tuxum", title: "Motsarella Unagrande, 280 g", price: 47990, stock: 20, image: "motsarella.webp", description: "Sendvichlar uchun motsarella, yog'liligi 45%." },

  // Go'sht va baliq
  { category: "gosht-baliq", title: "Andalus Doktorskaya kolbasasi, 500 g", price: 39990, stock: 30, image: "andalus.webp", description: "Qaynatilgan kolbasa, og'irligi 500 ± 20 g." },
  { category: "gosht-baliq", title: "Sherin Salyami kolbasasi, 730 g", price: 79990, stock: 16, image: "sherin.webp", description: "Yarim dudlangan kolbasa, og'irligi 730 ± 20 g." },
  { category: "gosht-baliq", title: "Qazi Delicates, 480 g", price: 159990, stock: 10, image: "qazi.webp", description: "Ot go'shtidan tayyorlangan qazi, og'irligi 480 ± 20 g." },
  { category: "gosht-baliq", title: "Dudlangan kurka go'shti, 350 g", price: 43990, stock: 14, image: "kurka.webp", description: "Dudlangan kurka go'shti, og'irligi 350 ± 20 g." },
  { category: "gosht-baliq", title: "Seld filesi moyda, 480 g", price: 35990, stock: 24, image: "seld.webp", description: "Meridian seld filesi, bo'laklangan, moyda." },
  { category: "gosht-baliq", title: "Gulmohi (forel), 1 kg", price: 99990, stock: 12, image: "gulmohi.webp", description: "Kamalak gulmohi, bitta baliq 2-3 kg. Narx 1 kg uchun." },
  { category: "gosht-baliq", title: "Dorado balig'i, 1 kg", price: 149990, stock: 8, image: "dorado.webp", description: "Butun dorado balig'i. Narx 1 kg uchun." },
  { category: "gosht-baliq", title: "Krevetka Vici, 1 kg", price: 104990, stock: 15, image: "krevetka.webp", description: "Pishirib muzlatilgan krevetka, o'lchami 50-70. Narx 1 kg uchun." },

  // Ichimliklar
  { category: "ichimliklar", title: "Chortoq ma'danli suvi, 750 ml", price: 12490, stock: 48, image: "chortoq.webp", description: "Shisha idishdagi ma'danli suv." },
  { category: "ichimliklar", title: "Borjomi ma'danli suvi, 1,25 l", price: 15990, stock: 44, image: "borjomi.webp", description: "Plastik idishdagi ma'danli suv." },
  { category: "ichimliklar", title: "Chernogolovka limonadi, 1,5 l", price: 6990, stock: 70, image: "chernogolovka.webp", description: "Gazlangan limonad." },
  { category: "ichimliklar", title: "Dobriy olma sharbati, 1 l", price: 17490, stock: 40, image: "dobriy.webp", description: "Olma sharbati." },
  { category: "ichimliklar", title: "Rich multifrukt sharbati, 1 l", price: 27990, stock: 28, image: "rich.webp", description: "Turli mevalar aralashmasidan sharbat." },
  { category: "ichimliklar", title: "Greenfield Earl Grey Fantasy choyi, 100 paket", price: 64490, stock: 20, image: "greenfield.webp", description: "Qora choy, har biri 2 g bo'lgan 100 ta paket." },
  { category: "ichimliklar", title: "Piala ko'k choyi, 25 paket", price: 14490, stock: 55, image: "piala.webp", description: "Ko'k choy, har biri 1,5 g bo'lgan 25 ta paket." },
  { category: "ichimliklar", title: "Nescafe Gold qahvasi, 95 g", price: 48990, stock: 32, image: "nescafe.webp", description: "Shisha idishdagi eruvchan qahva." },

  // Shirinliklar va gazaklar
  { category: "shirinlik-gazak", title: "Cheers chipsi, smetana va ko'kat, 130 g", price: 19990, stock: 65, image: "cheers.webp", description: "Smetana va ko'kat ta'mli chips." },
  { category: "shirinlik-gazak", title: "Alpen Gold sutli shokoladi, 80 g", price: 10990, stock: 90, image: "alpen-gold.webp", description: "Sutli shokolad plitkasi." },
  { category: "shirinlik-gazak", title: "Korovka vaflisi, 300 g", price: 18490, stock: 50, image: "korovka.webp", description: "Choy ustiga vafli, 300 g paket." },
  { category: "shirinlik-gazak", title: "Merci qora shokoladi 72%, 100 g", price: 24990, stock: 36, image: "merci.webp", description: "Achchiq shokolad, 72% kakao." },
  { category: "shirinlik-gazak", title: "Milka biskviti, 150 g", price: 24990, stock: 34, image: "milka-biskvit.webp", description: "To'ldirmali shokoladli biskvit." },
  { category: "shirinlik-gazak", title: "Lotte Choco Pie, kakaoli, 336 g", price: 30990, stock: 42, image: "choco-pie.webp", description: "Kakaoli biskvit, bir qutida 12 dona." },
  { category: "shirinlik-gazak", title: "Lovita pechenyesi, qulupnayli, 135 g", price: 10490, stock: 58, image: "lovita.webp", description: "Qulupnay jeleli pechenye." },
  { category: "shirinlik-gazak", title: "Ritter Sport, pechenye va qulupnay, 100 g", price: 24990, stock: 27, image: "ritter-sport.webp", description: "Pechenye va qulupnayli sutli shokolad." },
];
