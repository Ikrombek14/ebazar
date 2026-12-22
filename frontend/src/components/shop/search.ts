// Namuna katalogi uchun "aqlli" qidiruv: xatoga chidamli (smarphone -> smartphones),
// barcha tillarda (uz/ru/en) va qisman mos kelganda ham natija beradi (iphone 15 -> iPhone'lar).

// Foydalanuvchi ko'p yozadigan, lekin katalogda yo'q so'zlar -> toifa id
const SYNONYMS: Record<number, string> = {
  1: "phone telefon телефон mobil мобильный smartfon смартфон",
  2: "notebook kompyuter компьютер laptop",
  3: "tablet pad",
  4: "naushnik наушники quloqchin zaryad зарядка charger",
  5: "parfyum духи perfume atir",
  12: "watch soat часы",
  16: "watch soat часы",
  19: "furniture",
  22: "food ovqat еда mahsulot",
  23: "moto bike байк",
  24: "car mashina машина avto авто",
};

export const synonymsFor = (categoryId: number) => SYNONYMS[categoryId] ?? "";

export const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[ʻʼ‘’`']/g, "'")
    .replace(/ё/g, "е");

const words = (s: string) => normalize(s).split(/[^\p{L}\p{N}']+/u).filter(Boolean);

/** Levenshtein masofasi, limitdan oshsa erta to'xtaydi. */
function distance(a: string, b: string, limit: number) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      rowMin = Math.min(rowMin, cur[j]);
    }
    if (rowMin > limit) return limit + 1;
    prev = cur;
  }
  return prev[b.length];
}

/** Bitta so'z matnga qanchalik mos: 3 — so'z boshi, 2 — ichida bor, 1 — xato bilan, 0 — yo'q. */
function tokenScore(token: string, text: string, textWords: string[]) {
  if (textWords.some((w) => w.startsWith(token))) return 3;
  if (text.includes(token)) return 2;
  if (token.length < 4) return 0;
  const limit = token.length >= 7 ? 2 : 1;
  for (const w of textWords) {
    if (w.length < 3) continue;
    // so'zning o'zi yoki uning boshi (smarphone ~ smartphones)
    if (distance(token, w, limit) <= limit || distance(token, w.slice(0, token.length), limit) <= limit) return 1;
  }
  return 0;
}

export interface Scored<T> {
  item: T;
  score: number;
  /** nechta so'z topildi */
  hits: number;
  /** har bir so'z xatosiz topildi */
  exact: boolean;
}

/**
 * Matnlarni so'rov bo'yicha baholaydi. Barcha so'zlar topilganlar birinchi,
 * hech biri hammasini topmasa — eng ko'p so'z topilganlar qaytadi.
 */
export function rank<T>(items: T[], query: string, textOf: (item: T) => string, titleOf: (item: T) => string): T[] {
  const tokens = words(query);
  if (!tokens.length) return items;
  const scored: Scored<T>[] = [];
  for (const item of items) {
    const text = normalize(textOf(item));
    const tw = words(text);
    const title = normalize(titleOf(item));
    let score = 0;
    let hits = 0;
    let exact = true;
    for (const tok of tokens) {
      const s = tokenScore(tok, text, tw);
      if (s) {
        hits++;
        score += s + (title.startsWith(tok) ? 2 : 0);
      }
      if (s < 2) exact = false;
    }
    // teng bo'lsa qisqa nom (aniqroq mos) oldinda: "iPhone 6" > "iPhone 12 uchun g'ilof"
    if (hits) scored.push({ item, score: score - title.length / 200, hits, exact });
  }
  // aniq topilganlar bo'lsa, faqat xato bilan topilganlar chiqarilmaydi
  const pool = scored.some((s) => s.exact) ? scored.filter((s) => s.exact) : scored;
  const best = Math.max(0, ...pool.map((s) => s.hits));
  return pool
    .filter((s) => s.hits === best)
    .sort((a, b) => b.score - a.score)
    .map((s) => s.item);
}
