# Ebazar dizayn tizimi

Manba: do'kon peshtoqi (oq + qizil harflar, xantal ramka, qora panjarali shift). Kod: `frontend/src/app/globals.css`.

## Asosiy qoida
**Qizil faqat bosiladigan narsada.** "Savatga", "Rasmiylashtirish", Katalog tugmasi, savat soni. Matn, fon, bezak uchun qizil ishlatilmaydi — shunda xaridor qayerni bosishni darhol ko'radi.

## Ranglar
| Token | Yorug' | Qorong'i | Qayerda |
|---|---|---|---|
| `primary` (qizil) | `#E3202F` | `#E3202F` | Asosiy tugmalar, savat belgisi (oq matn bilan kontrast 4.6:1) |
| `brand-text` | `#C8102E` | `#FF6B74` | Qizil matn/havola: "5 dona qoldi", kategoriya havolasi |
| `mustard` (xantal) | `#E2A72E` | `#F0B94A` | Peshtoq ramkasi, aksiya joylari |
| `louvre` | `#1B1C20` | `#0A0A0C` | Bosh sahifa banneri, kirish animatsiyasi |
| `background` | `#F4F5F7` | `#0F1012` | Sahifa foni |
| `card` | `#FFFFFF` | `#18191C` | Kartalar, formalar |
| `foreground` | `#16161A` | `#F2F2F3` | Asosiy matn |
| `muted-foreground` | `#5F6068` | `#A0A1A8` | Ikkinchi darajali matn (sotuvchi, son) |
| `border` | `#E2E3E7` | `#2A2B30` | Chegaralar |
| `success` | `#14805E` | `#3CCF91` | "Buyurtma qabul qilindi" |
| `destructive` | `#C81E2A` | `#FF5A63` | Xatolar, o'chirish |

Tailwind'da: `bg-primary`, `text-brand-text`, `bg-mustard`, `bg-louvre`, `text-success`…

## Shriftlar
- **Golos Text** — butun interfeys (lotin + kirill). `font-sans`
- **Unbounded 600/800** — faqat sarlavhalar va katta narxlar (peshtoqdagi hajmli harflarga mos). `font-heading`
- Narxlar: `.price` klassi (bir xil kenglikdagi raqamlar), format `4 500 000 so'm`.

| Joy | O'lcham |
|---|---|
| Banner sarlavhasi | 32 → 50 px, Unbounded 800 |
| Sahifa sarlavhasi | 24 → 30 px, Unbounded 600 |
| Karta narxi | 18 px, bold |
| Karta nomi | 15 px, 2 qator |
| Yordamchi matn | 13 px |

## Shakl va o'lcham
- Burchaklar: tugma/maydon `rounded-xl` (12 px), rasm/karta `rounded-2xl` (16 px), chiplar `rounded-full`.
- Bosiladigan joy balandligi kamida 40 px (telefonda 44–48 px).
- Konteyner: maks. 1320 px, chetlar 16 px.
- Mahsulot to'ri: 2 (telefon) → 3 → 4 → 5 ustun.

## Komponentlar (`frontend/src/components/shop/`)
| Komponent | Vazifasi |
|---|---|
| `Header` | Bitta qator: logo · Katalog · qidiruv · til · mavzu · Kirish · Savat. Telefonda qidiruv 2-qatorda |
| `MobileTabBar` | Telefonda pastki menyu: Bosh · Katalog (pastdan chiquvchi oyna) · Savat · Buyurtmalar · Profil |
| `ProductCard` | Rasm → narx → nom → sotuvchi → qoldiq → "Savatga". Narx birinchi o'qiladi |
| `AddToCart` | "Savatga" bosilgach o'sha joyda `− 2 +` tanlagichga aylanadi, "Bekor qilish"li xabar chiqadi |
| `CanopyHero` | Bosh sahifa banneri: xantal ramka, panjara, chiroq chiziqlari, hajmli "ebazar" |
| `IntroSplash` | Kirish animatsiyasi, sessiyada bir marta, ~1.3 s, bosilsa yopiladi |
| `Logo` | Sumka ichida "e" + `e`**`bazar`** |

shadcn/ui: `button`, `dropdown-menu`, `sheet`, `skeleton`, `input` (`components/ui/`).

## Harakat (animatsiya)
- Faqat foydalanuvchi harakatiga javob: savat sonining "sakrashi", tugma ↔ tanlagich almashuvi, savatdan o'chirishda yig'ilish, mavzu almashganda yumshoq o'tish.
- Bitta "katta" lahza: kirish animatsiyasi va banner chiroqlari.
- Davomiylik 160–260 ms, egri chiziq `cubic-bezier(0.2, 0, 0, 1)`.
- `prefers-reduced-motion` yoqilgan bo'lsa, hammasi o'chadi (kirish animatsiyasi ham).
- Kutubxonalar: `motion` (animatsiya), `sonner` (xabarlar), `vaul` (telefonda pastdan chiquvchi oyna).

### Imzo harakatlar
| Harakat | Qachon | Fayl |
|---|---|---|
| Rasm "o'sishi" | Karta bosilganda rasm mahsulot sahifasidagi katta rasmga aylanadi, 420 ms | `use-morph.ts` |
| Savatga uchish | "Savatga" bosilganda rasm yoy bo'ylab savat belgisiga uchadi, 620 ms | `fly-to-cart.ts` |
| Jaluzi | Mavzu almashganda yangi mavzu panjara tirqishlaridan ochiladi, 620 ms | `globals.css` |
| Atlas soyabon | Toifa ochilganda yuqoridan yoyiladi, 550 ms | `CategoryStage.tsx` |
| Kartalar suzishi | Filtr va saralashda kartalar yangi joyiga boradi | `page.tsx` |
| Aylanuvchi summa | Savatdagi summa o'zgarganda | `RollingPrice.tsx` |

### Atlas ranglari
Faqat toifa peshtoqida (`CategoryStage`), matn doim oq: anor `#7D1128`, feruza-ko'k `#0F4760`, zumrad `#0D5140`, binafsha `#46245F`, za'faron `#6B3410`.

## Mavzu va til
- Mavzu: tizim sozlamasiga ergashadi, tugma bilan almashtiriladi (`localStorage.theme`). Sahifa ochilishida miltillamaydi.
- Til: `uz` (asosiy), `ru`, `en` — `frontend/src/lib/i18n.tsx`. Cookie `lang`. Mahsulot va kategoriya nomlari API'dan qanday kelsa, shunday ko'rsatiladi.

## Matn qoidalari
- Tugma nima qilishini aytadi: "Savatga", "Buyurtma berish", "Rasmiylashtirish".
- Xato nima bo'lganini va qanday tuzatishni aytadi: "Telefonni +998 XX XXX XX XX ko'rinishida yozing".
- Bo'sh holat keyingi qadamni beradi: "Savat bo'sh" → "Katalogni ochish".
