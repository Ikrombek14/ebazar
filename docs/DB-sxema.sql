-- =====================================================================
-- InBazar Onlayn Sotuv Platformasi — Ma'lumotlar bazasi sxemasi
-- DBMS : PostgreSQL 16
-- Fayl : 03-DB-sxema.sql   (Versiya 1.0 — 2026-12-21)
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ---------------------------------------------------------------------
-- 1. FOYDALANUVCHILAR VA ROLLAR
-- ---------------------------------------------------------------------
CREATE TYPE user_role AS ENUM ('customer','seller','branch_manager','warehouse','admin','moderator','courier');

CREATE TABLE users (
    id              BIGSERIAL PRIMARY KEY,
    phone           VARCHAR(20)  NOT NULL UNIQUE,          -- +998901234567
    full_name       VARCHAR(120),
    email           VARCHAR(160) UNIQUE,
    password_hash   VARCHAR(255),                          -- ixtiyoriy (SMS-kirish asosiy)
    role            user_role    NOT NULL DEFAULT 'customer',
    telegram_id     BIGINT UNIQUE,
    telegram_username VARCHAR(64),
    lang            VARCHAR(5)   NOT NULL DEFAULT 'uz',    -- uz | ru
    is_active       BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX idx_users_role ON users(role);

CREATE TABLE refresh_tokens (
    id           BIGSERIAL PRIMARY KEY,
    user_id      BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash   VARCHAR(64) NOT NULL UNIQUE,
    expires_at   TIMESTAMPTZ NOT NULL,
    revoked_at   TIMESTAMPTZ,
    user_agent   VARCHAR(255),
    ip           INET,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_refresh_user ON refresh_tokens(user_id);

CREATE TABLE user_addresses (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    label       VARCHAR(40),                 -- "Uy", "Ish"
    region      VARCHAR(80) NOT NULL,
    district    VARCHAR(80) NOT NULL,
    street      VARCHAR(160) NOT NULL,
    house       VARCHAR(20),
    apartment   VARCHAR(20),
    comment     VARCHAR(255),
    lat         NUMERIC(10,7),
    lng         NUMERIC(10,7),
    is_default  BOOLEAN NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_addr_user ON user_addresses(user_id);

-- ---------------------------------------------------------------------
-- 2. FILIALLAR (10 ta) VA OMBOR
-- ---------------------------------------------------------------------
CREATE TABLE branches (
    id            BIGSERIAL PRIMARY KEY,
    name          VARCHAR(120) NOT NULL,             -- "Chilonzor filiali"
    slug          VARCHAR(120) NOT NULL UNIQUE,
    address       VARCHAR(255) NOT NULL,
    region        VARCHAR(80),
    district      VARCHAR(80),
    lat           NUMERIC(10,7),
    lng           NUMERIC(10,7),
    phone         VARCHAR(20) NOT NULL,
    work_hours    VARCHAR(60) DEFAULT '09:00-21:00', -- matn ko'rinishida
    work_open     TIME DEFAULT '09:00',
    work_close    TIME DEFAULT '21:00',
    delivery_zone JSONB,                              -- {radius_km: 15, regions: [...]}
    sort_order    INT NOT NULL DEFAULT 0,
    is_active     BOOLEAN NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- id = 0 markaziy ombor sifatida ishlatiladi (yaratiladi):
INSERT INTO branches (id, name, slug, address, phone, is_active)
VALUES (0, 'Markaziy ombor', 'ombor', 'Toshkent sh.', '+998909469494', TRUE)
ON CONFLICT (id) DO NOTHING;
SELECT setval(pg_get_serial_sequence('branches','id'), (SELECT MAX(id) FROM branches));

-- ---------------------------------------------------------------------
-- 3. KATEGORIYA VA MAHSULOTLAR
-- ---------------------------------------------------------------------
CREATE TABLE categories (
    id           BIGSERIAL PRIMARY KEY,
    parent_id    BIGINT REFERENCES categories(id) ON DELETE CASCADE,
    name_uz      VARCHAR(160) NOT NULL,
    name_ru      VARCHAR(160),
    slug         VARCHAR(180) NOT NULL UNIQUE,
    description  TEXT,
    image_url    VARCHAR(500),
    icon         VARCHAR(80),
    sort_order   INT NOT NULL DEFAULT 0,
    is_active    BOOLEAN NOT NULL DEFAULT TRUE,
    seo_title    VARCHAR(200),
    seo_description VARCHAR(320),
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_cat_parent ON categories(parent_id);

CREATE TABLE products (
    id              BIGSERIAL PRIMARY KEY,
    category_id     BIGINT NOT NULL REFERENCES categories(id),
    slug            VARCHAR(200) NOT NULL UNIQUE,
    title           VARCHAR(255) NOT NULL,
    title_ru        VARCHAR(255),
    description     TEXT,
    brand           VARCHAR(120),
    gender          VARCHAR(20),                     -- male | female | unisex | kids
    material        VARCHAR(120),
    warranty_months INT NOT NULL DEFAULT 0,          -- kafolat (oy)
    return_policy   VARCHAR(255) DEFAULT '7 kun ichida almashtirish',
    main_image      VARCHAR(500),
    video_url       VARCHAR(500),
    tags            TEXT[],
    rating          NUMERIC(3,2) NOT NULL DEFAULT 0,
    reviews_count   INT NOT NULL DEFAULT 0,
    views_count     INT NOT NULL DEFAULT 0,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    is_featured     BOOLEAN NOT NULL DEFAULT FALSE,  -- bosh sahifada
    seo_title       VARCHAR(200),
    seo_description VARCHAR(320),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_prod_cat    ON products(category_id);
CREATE INDEX idx_prod_search ON products USING gin (title gin_trgm_ops);

CREATE TABLE product_variants (
    id           BIGSERIAL PRIMARY KEY,
    product_id   BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    sku          VARCHAR(60) NOT NULL UNIQUE,        -- IB-PJ-001-M
    size         VARCHAR(30),                        -- M, L, 40, 41...
    color        VARCHAR(60),
    color_hex    VARCHAR(9),                         -- #111827
    price        BIGINT NOT NULL,                    -- so'm (integer!)
    old_price    BIGINT,                             -- eski narx (chegirma uchun)
    cost_price   BIGINT,                             -- tannarx (faqat admin uchun)
    weight_gram  INT,
    is_active    BOOLEAN NOT NULL DEFAULT TRUE,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_var_product ON product_variants(product_id);

CREATE TABLE product_images (
    id          BIGSERIAL PRIMARY KEY,
    product_id  BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    url         VARCHAR(500) NOT NULL,
    alt         VARCHAR(255),
    sort_order  INT NOT NULL DEFAULT 0,
    is_video    BOOLEAN NOT NULL DEFAULT FALSE
);
CREATE INDEX idx_img_product ON product_images(product_id);

-- Stok: variant × filial
CREATE TABLE branch_stock (
    id           BIGSERIAL PRIMARY KEY,
    variant_id   BIGINT NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
    branch_id    BIGINT NOT NULL REFERENCES branches(id),
    quantity     INT NOT NULL DEFAULT 0,
    min_qty      INT NOT NULL DEFAULT 2,             -- kam qolganda ogohlantirish
    updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (variant_id, branch_id)
);
CREATE INDEX idx_stock_branch ON branch_stock(branch_id);

-- ---------------------------------------------------------------------
-- 4. SAVAT
-- ---------------------------------------------------------------------
CREATE TABLE carts (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id       BIGINT UNIQUE REFERENCES users(id) ON DELETE SET NULL,
    coupon_code   VARCHAR(40),
    expires_at    TIMESTAMPTZ NOT NULL DEFAULT now() + INTERVAL '7 days',
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE cart_items (
    id          BIGSERIAL PRIMARY KEY,
    cart_id     UUID NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
    variant_id  BIGINT NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
    quantity    INT NOT NULL DEFAULT 1 CHECK (quantity > 0),
    added_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (cart_id, variant_id)
);

-- ---------------------------------------------------------------------
-- 5. BUYURTMA, TO'LOV, YETKAZISH
-- ---------------------------------------------------------------------
CREATE TYPE order_status AS ENUM (
    'pending','confirmed','preparing','shipping','delivered',
    'cancelled','return_requested','returned'
);

CREATE TABLE orders (
    id               BIGSERIAL PRIMARY KEY,
    number           VARCHAR(20) NOT NULL UNIQUE,     -- IB-2026-004471
    user_id          BIGINT REFERENCES users(id) ON DELETE SET NULL,
    branch_id        BIGINT REFERENCES branches(id), -- olib ketilsa
    status           order_status NOT NULL DEFAULT 'pending',
    customer_name    VARCHAR(120) NOT NULL,
    phone            VARCHAR(20) NOT NULL,
    -- yetkazish
    delivery_method  VARCHAR(20) NOT NULL,            -- courier | pickup | post
    region           VARCHAR(80),
    district         VARCHAR(80),
    street           VARCHAR(160),
    house            VARCHAR(20),
    apartment        VARCHAR(20),
    address_comment  VARCHAR(255),
    lat              NUMERIC(10,7),
    lng              NUMERIC(10,7),
    slot             TIMESTAMPTZ,                    -- yetkazish vaqti
    -- moliya
    subtotal         BIGINT NOT NULL DEFAULT 0,
    discount         BIGINT NOT NULL DEFAULT 0,
    coupon_code      VARCHAR(40),
    delivery_fee     BIGINT NOT NULL DEFAULT 0,
    total            BIGINT NOT NULL DEFAULT 0,
    -- boshqa
    comment          VARCHAR(500),
    source           VARCHAR(20) NOT NULL DEFAULT 'web', -- web | app | admin | telegram
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_orders_user   ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_branch ON orders(branch_id, created_at);
CREATE INDEX idx_orders_date   ON orders(created_at);

CREATE TABLE order_items (
    id            BIGSERIAL PRIMARY KEY,
    order_id      BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    variant_id    BIGINT NOT NULL REFERENCES product_variants(id),
    product_title VARCHAR(255) NOT NULL,             -- snapshot
    size          VARCHAR(30),
    color         VARCHAR(60),
    sku           VARCHAR(60),
    unit_price    BIGINT NOT NULL,
    old_price     BIGINT,
    quantity      INT NOT NULL,
    line_total    BIGINT NOT NULL
);
CREATE INDEX idx_oi_order ON order_items(order_id);

CREATE TABLE order_status_history (
    id          BIGSERIAL PRIMARY KEY,
    order_id    BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    old_status  order_status,
    new_status  order_status NOT NULL,
    changed_by  BIGINT REFERENCES users(id),
    note        VARCHAR(350),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_osh_order ON order_status_history(order_id);

CREATE TYPE payment_status AS ENUM ('waiting','paid','refunded','failed');
CREATE TABLE payments (
    id             BIGSERIAL PRIMARY KEY,
    order_id       BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    provider       VARCHAR(20) NOT NULL,             -- payme | click | cash | card
    status         payment_status NOT NULL DEFAULT 'waiting',
    amount         BIGINT NOT NULL,
    provider_tx_id VARCHAR(120),                     -- Payme/Click tranzaksiya id
    checkout_url   VARCHAR(500),
    paid_at        TIMESTAMPTZ,
    payload        JSONB,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_pay_order ON payments(order_id);

CREATE TABLE deliveries (
    id             BIGSERIAL PRIMARY KEY,
    order_id       BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    courier_name   VARCHAR(120),
    courier_phone  VARCHAR(20),
    provider       VARCHAR(30),                      -- own | yandex | cdek
    status         VARCHAR(30) DEFAULT 'assigned',   -- assigned | picked | on_way | delivered
    shipped_at     TIMESTAMPTZ,
    delivered_at   TIMESTAMPTZ,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
-- 6. AKSIYA, KUPON, BANNER
-- ---------------------------------------------------------------------
CREATE TABLE promotions (
    id            BIGSERIAL PRIMARY KEY,
    title         VARCHAR(200) NOT NULL,
    slug          VARCHAR(200) NOT NULL UNIQUE,
    description   TEXT,
    discount_percent INT CHECK (discount_percent BETWEEN 1 AND 90),
    starts_at     TIMESTAMPTZ,
    ends_at       TIMESTAMPTZ,
    is_active     BOOLEAN NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE coupons (
    id             BIGSERIAL PRIMARY KEY,
    code           VARCHAR(40) NOT NULL UNIQUE,
    discount_type  VARCHAR(10) NOT NULL,             -- percent | fixed
    discount_value BIGINT NOT NULL,                  -- 10 (%) yoki 20000 (so'm)
    min_order      BIGINT DEFAULT 0,
    max_uses       INT,
    used_count     INT NOT NULL DEFAULT 0,
    starts_at      TIMESTAMPTZ,
    expires_at     TIMESTAMPTZ,
    is_active      BOOLEAN NOT NULL DEFAULT TRUE,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE banners (
    id          BIGSERIAL PRIMARY KEY,
    title       VARCHAR(200) NOT NULL,
    image_url   VARCHAR(500) NOT NULL,
    link_url    VARCHAR(500),
    position    VARCHAR(40) NOT NULL DEFAULT 'home',  -- home | category | popup
    sort_order  INT NOT NULL DEFAULT 0,
    starts_at   TIMESTAMPTZ,
    ends_at     TIMESTAMPTZ,
    is_active   BOOLEAN NOT NULL DEFAULT TRUE
);

-- ---------------------------------------------------------------------
-- 7. SHARH, SEVIMLILAR, BILDIRISHNOMALAR
-- ---------------------------------------------------------------------
CREATE TABLE reviews (
    id          BIGSERIAL PRIMARY KEY,
    product_id  BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    user_id     BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    order_id    BIGINT REFERENCES orders(id),        -- faqat xarid qilgan
    rating      INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    text        VARCHAR(1000),
    images      TEXT[],
    status      VARCHAR(20) NOT NULL DEFAULT 'pending', -- pending | approved | rejected
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (product_id, user_id, order_id)
);
CREATE INDEX idx_rev_product ON reviews(product_id, status);

CREATE TABLE wishlists (
    user_id    BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, product_id)
);

CREATE TABLE notifications (
    id         BIGSERIAL PRIMARY KEY,
    user_id    BIGINT REFERENCES users(id) ON DELETE CASCADE,
    channel    VARCHAR(20) NOT NULL,                 -- sms | push | telegram | email
    title      VARCHAR(200),
    body       VARCHAR(1000),
    status     VARCHAR(20) NOT NULL DEFAULT 'queued',-- queued | sent | failed
    sent_at    TIMESTAMPTZ,
    error      VARCHAR(300),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_notif_user ON notifications(user_id, created_at);

-- ---------------------------------------------------------------------
-- 8. SOZLAMALAR, AUDIT
-- ---------------------------------------------------------------------
CREATE TABLE settings (
    key         VARCHAR(100) PRIMARY KEY,
    value       JSONB NOT NULL,
    updated_by  BIGINT REFERENCES users(id),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE audit_logs (
    id         BIGSERIAL PRIMARY KEY,
    user_id    BIGINT REFERENCES users(id),
    action     VARCHAR(80) NOT NULL,                 -- product.update, order.status
    entity     VARCHAR(60),
    entity_id  BIGINT,
    old_value  JSONB,
    new_value  JSONB,
    ip         INET,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_audit_date ON audit_logs(created_at);

-- ---------------------------------------------------------------------
-- 9. TRIGGERS (updated_at avtomatik)
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated    BEFORE UPDATE ON users    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_products_updated BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_orders_updated   BEFORE UPDATE ON orders   FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_carts_updated    BEFORE UPDATE ON carts    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------------------------------------------------------------------
-- 10. BOSHLANG'ICH MA'LUMOTLAR (seed)
-- ---------------------------------------------------------------------
INSERT INTO settings (key, value) VALUES
 ('site_name', '"InBazar"'),
 ('site_description', '"InBazar — ishonchli bozor. 10 filial, kafolat 3-6 oy"'),
 ('phone_primary', '"+998909469494"'),
 ('phone_secondary', '"+998970138888"'),
 ('delivery_fee_tashkent', '20000'),
 ('free_delivery_from', '500000'),
 ('currency', '"UZS"')
ON CONFLICT (key) DO NOTHING;

INSERT INTO categories (name_uz, slug, sort_order) VALUES
 ('Erkaklar',   'erkaklar', 1),
 ('Ayollar',    'ayollar',  2),
 ('Bolalar',    'bolalar',  3),
 ('Poyabzal',   'poyabzal', 4),
 ('Aksessuarlar','aksesuarlar',5)
ON CONFLICT (slug) DO NOTHING;
