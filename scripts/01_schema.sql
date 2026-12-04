-- =========================================
-- RoViLi SaaS - DATABASE SCHEMA
-- =========================================
-- Este archivo crea toda la estructura
-- Ejecutar sobre base de datos: interbeaut
-- =========================================

-- =========================
-- EXTENSIONES
-- =========================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS citext;
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- =========================
-- ENUMS
-- =========================
DO $$ BEGIN
  CREATE TYPE role_type AS ENUM ('SUPERADMIN', 'ADMIN', 'RECEPTIONIST');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE business_status AS ENUM ('ACTIVE', 'INACTIVE');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE staff_position AS ENUM ('RECEPTION', 'PROFESSIONAL');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE appointment_status AS ENUM ('PENDING', 'CONFIRMED', 'CANCELLED', 'NO_SHOW', 'COMPLETED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE sale_status AS ENUM ('PAID', 'VOID');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE sale_item_type AS ENUM ('PRODUCT', 'SERVICE');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- =========================
-- TABLAS
-- =========================

-- 1) BUSINESS / SALON
CREATE TABLE IF NOT EXISTS businesses (
  id                 uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name               text NOT NULL UNIQUE,
  subdomain          text NOT NULL UNIQUE,
  status             business_status NOT NULL DEFAULT 'ACTIVE',

  legal_name         text,
  phone              text,
  email              citext,
  address            text,

  primary_color      text,
  secondary_color    text,
  logo_url           text,

  subscription_start date,
  subscription_end   date,
  warning_days       integer NOT NULL DEFAULT 5,

  opening_time       time NULL,
  closing_time       time NULL,

  is_configured      boolean NOT NULL DEFAULT false,

  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT business_schedule_check
    CHECK (
      opening_time IS NULL
      OR closing_time IS NULL
      OR opening_time < closing_time
    )
);

CREATE INDEX IF NOT EXISTS idx_businesses_status ON businesses(status);
CREATE INDEX IF NOT EXISTS idx_businesses_subdomain ON businesses(subdomain);

-- 2) CONTENIDO INSTITUCIONAL
CREATE TABLE IF NOT EXISTS business_content (
  business_id   uuid PRIMARY KEY REFERENCES businesses(id) ON DELETE CASCADE,
  about_us      text,
  mission       text,
  vision        text,
  values        text,
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- 3) USERS (LOGIN)
CREATE TABLE IF NOT EXISTS users (
  id                    uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id            uuid NULL REFERENCES businesses(id) ON DELETE CASCADE,
  role                  role_type NOT NULL,

  first_name            text NOT NULL,
  last_name             text NOT NULL,
  email                 citext NOT NULL UNIQUE,

  password_hash         text NOT NULL,
  is_active             boolean NOT NULL DEFAULT true,
  must_change_password  boolean NOT NULL DEFAULT false,
  last_login_at         timestamptz,

  created_at            timestamptz NOT NULL DEFAULT now(),
  updated_at            timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT users_business_role_check CHECK (
    (role = 'SUPERADMIN' AND business_id IS NULL)
    OR
    (role IN ('ADMIN','RECEPTIONIST') AND business_id IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_users_business_role ON users(business_id, role);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);



-- 4) PASSWORD RESETS / TEMP
CREATE TABLE IF NOT EXISTS password_resets (
  id               uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  target_user_id   uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  requested_by_id  uuid NULL REFERENCES users(id) ON DELETE SET NULL,

  temp_hash        text NOT NULL,
  expires_at       timestamptz NOT NULL,
  used_at          timestamptz,
  created_at       timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_password_resets_target ON password_resets(target_user_id, expires_at);

-- 5) STAFF (PERSONAL)
CREATE TABLE IF NOT EXISTS staff (
  id            uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id    uuid NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,

  full_name      text NOT NULL,
  position       staff_position NOT NULL,
  specialty      text,
  phone          text,
  is_active      boolean NOT NULL DEFAULT true,

  user_id        uuid UNIQUE NULL REFERENCES users(id) ON DELETE SET NULL,

  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT staff_user_link_check CHECK (
    (position = 'RECEPTION' AND user_id IS NOT NULL)
    OR
    (position = 'PROFESSIONAL' AND user_id IS NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_staff_business_position ON staff(business_id, position);
CREATE INDEX IF NOT EXISTS idx_staff_business_specialty ON staff(business_id, specialty);

-- 6) CLIENTS (SIN LOGIN)
CREATE TABLE IF NOT EXISTS clients (
  id            uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id    uuid NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,

  full_name      text NOT NULL,
  national_id    text NOT NULL,
  phone          text NOT NULL,
  email          citext NOT NULL,
  address        text NOT NULL,

  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT clients_business_national_unique UNIQUE (business_id, national_id),
  CONSTRAINT clients_business_email_unique UNIQUE (business_id, email)
);

CREATE INDEX IF NOT EXISTS idx_clients_business_name ON clients(business_id, full_name);

-- 7) SERVICE CATEGORIES + SERVICES
CREATE TABLE IF NOT EXISTS service_categories (
  id           uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id   uuid NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  name          text NOT NULL,
  required_specialty text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT service_categories_unique UNIQUE (business_id, name)
);

CREATE TABLE IF NOT EXISTS services (
  id              uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id      uuid NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  category_id      uuid NOT NULL REFERENCES service_categories(id) ON DELETE RESTRICT,

  name             text NOT NULL,
  description      text,
  duration_minutes integer NOT NULL CHECK (duration_minutes > 0),
  price            numeric(12,2) NOT NULL CHECK (price >= 0),

  is_active        boolean NOT NULL DEFAULT true,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT services_unique_name UNIQUE (business_id, name)
);

CREATE INDEX IF NOT EXISTS idx_services_business_category ON services(business_id, category_id);

CREATE TABLE IF NOT EXISTS service_images (
  id          uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  service_id  uuid NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  image_url   text NOT NULL
);

-- 8) PRODUCTS
CREATE TABLE IF NOT EXISTS products (
  id           uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id   uuid NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,

  name          text NOT NULL,
  description   text,
  price         numeric(12,2) NOT NULL CHECK (price >= 0),
  stock         integer NOT NULL DEFAULT 0 CHECK (stock >= 0),

  is_active     boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT products_unique_name UNIQUE (business_id, name)
);

CREATE INDEX IF NOT EXISTS idx_products_business_active ON products(business_id, is_active);
CREATE INDEX IF NOT EXISTS idx_products_business_name ON products(business_id, name);

CREATE TABLE IF NOT EXISTS product_images (
  id          uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id  uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  image_url   text NOT NULL
);

-- 9) BLOQUEOS DE AGENDA
CREATE TABLE IF NOT EXISTS staff_unavailability (
  id            uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id    uuid NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  staff_id       uuid NOT NULL REFERENCES staff(id) ON DELETE CASCADE,

  start_at       timestamptz NOT NULL,
  end_at         timestamptz NOT NULL,
  reason         text,
  created_by     uuid NULL REFERENCES users(id) ON DELETE SET NULL,

  created_at     timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT unavailability_time_check CHECK (end_at > start_at)
);

CREATE INDEX IF NOT EXISTS idx_unavailability_staff_time ON staff_unavailability(staff_id, start_at, end_at);

-- 10) APPOINTMENTS
CREATE TABLE IF NOT EXISTS appointments (
  id             uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id     uuid NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,

  client_id       uuid NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
  service_id      uuid NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
  professional_id uuid NOT NULL REFERENCES staff(id) ON DELETE RESTRICT,

  start_at        timestamptz NOT NULL,
  end_at          timestamptz NOT NULL,
  status          appointment_status NOT NULL DEFAULT 'CONFIRMED',

  created_by_role text NOT NULL CHECK (created_by_role IN ('CLIENT','RECEPTIONIST','ADMIN')),
  notes           text,

  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT appointment_time_check CHECK (end_at > start_at)
);

CREATE INDEX IF NOT EXISTS idx_appointments_business_date ON appointments(business_id, start_at);
CREATE INDEX IF NOT EXISTS idx_appointments_professional_date ON appointments(professional_id, start_at);
CREATE INDEX IF NOT EXISTS idx_appointments_client ON appointments(client_id);

-- Evitar traslapes por profesional (solo para estados activos)
ALTER TABLE appointments
  ADD CONSTRAINT appointments_no_overlap
  EXCLUDE USING gist (
    professional_id WITH =,
    tstzrange(start_at, end_at, '[)') WITH &&
  )
  WHERE (status IN ('PENDING','CONFIRMED','COMPLETED'));

-- 11) REVIEWS
CREATE TABLE IF NOT EXISTS reviews (
  id           uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id   uuid NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  client_name   text,
  rating        integer CHECK (rating BETWEEN 1 AND 5),
  comment       text NOT NULL,
  is_visible    boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_reviews_business_visible ON reviews(business_id, is_visible, created_at DESC);

-- 12) SALES / PAYMENTS
CREATE TABLE IF NOT EXISTS sales (
  id              uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id      uuid NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,

  sale_number      integer NOT NULL,
  created_by_user  uuid NULL REFERENCES users(id) ON DELETE SET NULL,
  appointment_id   uuid NULL REFERENCES appointments(id) ON DELETE SET NULL,

  status           sale_status NOT NULL DEFAULT 'PAID',
  paid_at          timestamptz NOT NULL DEFAULT now(),
  total_amount     numeric(12,2) NOT NULL CHECK (total_amount >= 0),

  created_at       timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT uq_sales_business_sale_number UNIQUE (business_id, sale_number)
);

CREATE INDEX IF NOT EXISTS idx_sales_business_paid_at ON sales(business_id, paid_at);

CREATE INDEX IF NOT EXISTS idx_sales_business_sale_number ON sales(business_id, sale_number);

CREATE TABLE IF NOT EXISTS sale_items (
  id            uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  sale_id        uuid NOT NULL REFERENCES sales(id) ON DELETE CASCADE,

  item_type      sale_item_type NOT NULL,
  product_id     uuid NULL REFERENCES products(id) ON DELETE RESTRICT,
  service_id     uuid NULL REFERENCES services(id) ON DELETE RESTRICT,

  quantity       integer NOT NULL DEFAULT 1 CHECK (quantity > 0),
  unit_price     numeric(12,2) NOT NULL CHECK (unit_price >= 0),
  line_total     numeric(12,2) NOT NULL CHECK (line_total >= 0),

  CONSTRAINT sale_item_target_check CHECK (
    (item_type = 'PRODUCT' AND product_id IS NOT NULL AND service_id IS NULL)
    OR
    (item_type = 'SERVICE' AND service_id IS NOT NULL AND product_id IS NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_sale_items_sale ON sale_items(sale_id);

-- 13) CONTACT FORM
CREATE TABLE IF NOT EXISTS contact_messages (
  id           uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name    text NOT NULL,
  last_name    text NOT NULL,
  email        citext NOT NULL,
  phone        text NOT NULL,
  subject      text NOT NULL,
  message      text NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now()
);

-- 14) Refresh Token
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash text NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz NULL
);

CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id
  ON refresh_tokens(user_id);

CREATE INDEX IF NOT EXISTS idx_refresh_tokens_token_hash
  ON refresh_tokens(token_hash);

CREATE INDEX IF NOT EXISTS idx_refresh_tokens_expires_at
  ON refresh_tokens(expires_at);