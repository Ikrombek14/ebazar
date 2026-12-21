# Dizayn — egasi: Mirzoxid

- **Figma/Stitch havola:** _(11:30 gacha qo'yiladi)_
- **Ko'rgazma:** [`style-guide.html`](style-guide.html) — faylni brauzerda oching: ranglar, tugmalar, forma va mahsulot kartasi bir joyda.

## Ranglar
| Nomi | HEX | Qayerda |
|---|---|---|
| primary | `#0E7490` | asosiy tugma, havolalar, fokus |
| primary hover | `#155E75` | asosiy tugma ustiga borilganda |
| secondary | `#E3F1F4` | ikkinchi darajali tugma foni (matni `#155E75`) |
| highlight | `#F5A524` | savatdagi son belgisi, "Yangi" yorlig'i (matni `#14262E`, oq emas) |
| background | `#FFFFFF` | sahifa va karta foni |
| surface | `#F5F8F9` | rasm orqasi, footer, jadval sarlavhasi |
| text | `#14262E` | asosiy matn, narx |
| text muted | `#56686F` | izoh, sotuvchi nomi, sana |
| border | `#DCE5E8` | karta va jadval chiziqlari |
| input border | `#7C9098` | input chegarasi |
| danger | `#C62828` | xato, o'chirish |

### Buyurtma statuslari
| Status (`docs/API.md`) | Ekranda | Matn | Fon |
|---|---|---|---|
| `new` | Yangi | `#8A5200` | `#FFF3DC` |
| `shipping` | Yo'lda | `#155E75` | `#E3F1F4` |
| `delivered` | Yetkazildi | `#1F7A4D` | `#E6F4EC` |
| `cancelled` | Bekor qilindi | `#C62828` | `#FDECEC` |

Status doim matn bilan yoziladi, faqat rang bilan emas.

## Shrift
- Sarlavha: **Onest** 700 — H1 28px (telefonda 24px), H2 20px
- Matn: **Onest** 400 — 16px, izoh 14px; tugma 600, narx 700

Onest'da o'zbekcha `ʻ` va `ʼ` belgilari bor (Manrope va Figtree'da yo'q).

## Tugma va shakllar
| Tugma | Ko'rinishi | Qachon |
|---|---|---|
| Asosiy | fon primary, matn oq | ekranda bitta: "Savatga qo'shish", "Buyurtma berish" |
| Ikkinchi | fon secondary, matn `#155E75` | "Tahrirlash", "Savatga o'tish" |
| Chegarali | fon oq, border `#7C9098`, matn text | "Bekor qilish", filtrlar |
| Xavfli | fon danger, matn oq | faqat "O'chirish" |

- Balandligi 44px, yon padding 20px, burchak 10px. Karta burchagi 14px.
- Fokus: 2px primary chiziq, 2px oraliq. O'chiq (disabled) tugma: 50% shaffof.
- Karta: 1px border, soyasiz.
- Narx: `4 500 000 so'm`.
- Hozircha faqat yorug' rejim.

## Logo
- `frontend/public/logo.svg` — to'liq logo, Header uchun (balandligi 32px, oq fonda)
- `frontend/public/logo-mark.svg` — faqat belgi, kichik joylar uchun
- `docs/design/favicon.ico` — tayyor favicon. **Uni `frontend/src/app/favicon.ico` o'rniga qo'yish kerak**, `frontend/public/` ga emas: `src/app/` dagi eski fayl turganda `public/` dagisi ko'rinmaydi (sinab ko'rilgan).

## Ibrohim uchun: `globals.css`
`npx shadcn@latest init` dan keyin `:root` ichidagi shu qiymatlarni almashtiring, qolganlariga tegmang:

```css
:root {
  --radius: 0.625rem;
  --background: #ffffff;
  --foreground: #14262e;
  --card: #ffffff;
  --card-foreground: #14262e;
  --popover: #ffffff;
  --popover-foreground: #14262e;
  --primary: #0e7490;
  --primary-foreground: #ffffff;
  --secondary: #e3f1f4;
  --secondary-foreground: #155e75;
  --muted: #f5f8f9;
  --muted-foreground: #56686f;
  --accent: #e3f1f4;
  --accent-foreground: #155e75;
  --destructive: #c62828;
  --border: #dce5e8;
  --input: #7c9098;
  --ring: #0e7490;
  --highlight: #f5a524;
  --highlight-foreground: #14262e;
}

@theme inline {
  --color-highlight: var(--highlight);
  --color-highlight-foreground: var(--highlight-foreground);
}
```

- `@media (prefers-color-scheme: dark)` blokini va `body` dagi `font-family: Arial` qatorini olib tashlang.
- `layout.tsx` da `Geist` o'rniga: `Onest({ variable: "--font-onest", subsets: ["latin"] })`, `<html>` ga `onest.variable`, `globals.css` da `--font-sans: var(--font-onest)`.
