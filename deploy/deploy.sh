#!/usr/bin/env bash
# Ebazar: har bir reliz uchun serverda ishga tushiriladi (GitHub Actions ham shuni chaqiradi).
# Foydalanish:  bash /opt/ebazar/deploy/deploy.sh
set -euo pipefail

APP_DIR=/opt/ebazar
BRANCH="${BRANCH:-main}"  # birinchi sinov uchun: BRANCH=feature/devops

cd "$APP_DIR"

# --- Eng so'nggi kodni olish ---
echo ">> Kod yangilanmoqda ($BRANCH)..."
git fetch origin "$BRANCH"
git reset --hard "origin/$BRANCH"
echo "   Commit: $(git rev-parse --short HEAD)"

# --- Backend ---
echo ">> Backend: paketlar..."
cd "$APP_DIR/backend"
npm ci --omit=dev
if [[ -f prisma/schema.prisma ]]; then
  echo ">> Backend: Prisma generate + migrate deploy..."
  npx prisma generate
  npx prisma migrate deploy
fi
mkdir -p uploads

# --- Frontend ---
echo ">> Frontend: paketlar va build..."
cd "$APP_DIR/frontend"
# Lockfile hali yo'q bo'lsa npm install ishlatamiz (npm ci lockfile talab qiladi).
if [[ -f package-lock.json ]]; then npm ci; else npm install --no-audit --no-fund; fi
npm run build

# --- pm2 orqali ishga tushirish / qayta yuklash ---
echo ">> pm2 qayta yuklanmoqda..."
cd "$APP_DIR"
pm2 startOrReload deploy/ecosystem.config.cjs --update-env
pm2 save

# --- Sog'liqni tekshirish ---
echo ">> Health check..."
for i in $(seq 1 15); do
  if curl -fsS http://127.0.0.1:4000/api/health >/dev/null; then
    echo ">> Deploy muvaffaqiyatli: backend javob beryapti."
    exit 0
  fi
  sleep 2
done
echo "Xato: backend /api/health ga javob bermadi. Loglar: pm2 logs ebazar-api" >&2
exit 1
