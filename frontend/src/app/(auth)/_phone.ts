// EGASI: Doniyor — telefon raqamni +998XXXXXXXXX ko'rinishiga keltirish
export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 9) return "+998" + digits;
  return "+" + digits;
}

export const isValidPhone = (p: string) => /^\+998\d{9}$/.test(p);
