#!/usr/bin/env bash
# Ebazar: serverni birinchi marta sozlash (bir marta, root sifatida ishga tushiriladi).
# Foydalanish:  DB_PASSWORD='kuchli-parol' bash setup-server.sh
# Qayta ishga tushirish xavfsiz (idempotent): bor narsalar qayta yaratilmaydi.
set -euo pipefail

APP_DIR=/opt/ebazar
REPO_URL=https://github.com/Ikrombek14/ebazar.git
BRANCH="${BRANCH:-main}"  # birinchi sinov uchun: BRANCH=feature/devops
DB_NAME=ebazar
DB_USER=ebazar

# --- Tekshiruvlar ---
if [[ $EUID -ne 0 ]]; then
  echo "Xato: bu skriptni root sifatida ishga tushiring." >&2
  exit 1
fi
if [[ -z "${DB_PASSWORD:-}" ]]; then
  echo "Xato: DB_PASSWORD o'zgaruvchisi berilmagan. Masalan: DB_PASSWORD='...' bash setup-server.sh" >&2
  exit 1
fi
if [[ ! "$DB_PASSWORD" =~ ^[A-Za-z0-9._-]+$ ]]; then
  echo "Xato: DB_PASSWORD faqat harf, raqam va . _ - belgilaridan iborat bo'lsin (URL va SQL uchun xavfsiz)." >&2
  exit 1
fi

export DEBIAN_FRONTEND=noninteractive

# --- Tizim paketlari ---
echo ">> Paketlar o'rnatilmoqda..."
apt-get update -y
apt-get install -y git nginx postgresql curl ufw ca-certificates openssl

# --- Node.js (kamida 22; yangiroq versiya bo'lsa tegmaymiz) ---
NODE_MAJOR=$(node -v 2>/dev/null | sed -E 's/^v([0-9]+).*/\1/' || true)
if [[ -z "$NODE_MAJOR" || "$NODE_MAJOR" -lt 22 ]]; then
  echo ">> Node.js 22 o'rnatilmoqda..."
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi
echo "Node: $(node -v), npm: $(npm -v)"

# --- pm2 ---
if ! command -v pm2 >/dev/null 2>&1; then
  echo ">> pm2 o'rnatilmoqda..."
  npm install -g pm2
fi

# --- PostgreSQL: rol va baza ---
echo ">> PostgreSQL sozlanmoqda..."
systemctl enable --now postgresql
if ! sudo -u postgres psql -tAc "SELECT 1 FROM pg_roles WHERE rolname='${DB_USER}'" | grep -q 1; then
  sudo -u postgres psql -c "CREATE ROLE ${DB_USER} WITH LOGIN PASSWORD '${DB_PASSWORD}';"
else
  # Parolni yangilab qo'yamiz (DB_PASSWORD o'zgargan bo'lishi mumkin)
  sudo -u postgres psql -c "ALTER ROLE ${DB_USER} WITH LOGIN PASSWORD '${DB_PASSWORD}';"
fi
if ! sudo -u postgres psql -tAc "SELECT 1 FROM pg_database WHERE datname='${DB_NAME}'" | grep -q 1; then
  sudo -u postgres psql -c "CREATE DATABASE ${DB_NAME} OWNER ${DB_USER};"
fi

# --- Kodni olish ---
echo ">> Repozitoriy tayyorlanmoqda..."
if [[ -d "$APP_DIR/.git" ]]; then
  git -C "$APP_DIR" fetch origin "$BRANCH"
  git -C "$APP_DIR" checkout "$BRANCH"
  git -C "$APP_DIR" reset --hard "origin/$BRANCH"
else
  git clone --branch "$BRANCH" "$REPO_URL" "$APP_DIR"
fi

# --- backend/.env (faqat yo'q bo'lsa yaratiladi) ---
BACKEND_ENV="$APP_DIR/backend/.env"
if [[ ! -f "$BACKEND_ENV" ]]; then
  echo ">> backend/.env yaratilmoqda..."
  if [[ -f "$APP_DIR/backend/.env.example" ]]; then
    cp "$APP_DIR/backend/.env.example" "$BACKEND_ENV"
  else
    touch "$BACKEND_ENV"
  fi
  JWT_SECRET_VALUE="$(openssl rand -hex 32)"
  DATABASE_URL_VALUE="postgresql://${DB_USER}:${DB_PASSWORD}@localhost:5432/${DB_NAME}?schema=public"
  SERVER_IP="$(hostname -I | awk '{print $1}')"

  # Kalit=qiymat ni o'rnatadi: bor bo'lsa almashtiradi, yo'q bo'lsa qo'shadi
  set_env() {
    local key="$1" value="$2"
    if grep -qE "^${key}=" "$BACKEND_ENV"; then
      # | ajratgich: qiymatlarda / bo'lishi mumkin
      sed -i "s|^${key}=.*|${key}=${value}|" "$BACKEND_ENV"
    else
      echo "${key}=${value}" >> "$BACKEND_ENV"
    fi
  }
  set_env PORT 4000
  set_env DATABASE_URL "$DATABASE_URL_VALUE"
  set_env JWT_SECRET "$JWT_SECRET_VALUE"
  set_env FRONTEND_URL "http://${SERVER_IP}"
  chmod 600 "$BACKEND_ENV"
  echo "   TELEGRAM_BOT_TOKEN va TELEGRAM_CHAT_ID ni keyinroq $BACKEND_ENV ichida qo'lda to'ldiring."
else
  echo ">> backend/.env allaqachon bor, tegilmadi."
fi

# --- frontend/.env.production (faqat yo'q bo'lsa) ---
FRONTEND_ENV="$APP_DIR/frontend/.env.production"
if [[ ! -f "$FRONTEND_ENV" ]]; then
  echo ">> frontend/.env.production yaratilmoqda..."
  cat > "$FRONTEND_ENV" <<'EOF'
NEXT_PUBLIC_API_URL=/api
NEXT_PUBLIC_USE_MOCK=false
EOF
else
  echo ">> frontend/.env.production allaqachon bor, tegilmadi."
fi

# --- Yuklangan fayllar papkasi ---
mkdir -p "$APP_DIR/backend/uploads"

# --- nginx ---
echo ">> nginx sozlanmoqda..."
cp "$APP_DIR/deploy/nginx-ebazar.conf" /etc/nginx/sites-available/ebazar
ln -sf /etc/nginx/sites-available/ebazar /etc/nginx/sites-enabled/ebazar
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl enable nginx
systemctl reload nginx || systemctl restart nginx

# --- Firewall ---
echo ">> ufw sozlanmoqda..."
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw --force enable

# --- pm2 server qayta yonganda avtomatik ishga tushsin ---
pm2 startup systemd -u root --hp /root >/dev/null || true

# --- Birinchi deploy ---
echo ">> Birinchi deploy boshlanmoqda..."
bash "$APP_DIR/deploy/deploy.sh"

echo ">> Tayyor! Sayt: http://$(hostname -I | awk '{print $1}')"
