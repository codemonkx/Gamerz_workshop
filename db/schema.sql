-- GAMERZWORKSHOP Local PostgreSQL Schema

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Store Products Catalog
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  brand TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN (
    'Graphics Card', 'Processor', 'RAM', 'Motherboard', 'Headset',
    'Power Supply', 'Mouse', 'Keyboard', 'Monitor', 'Cabinet',
    'AIO', 'Air Cooler', 'SSD', 'Gamepad', 'Laptop Cooling Pad',
    'Mousepad', 'Router'
  )),
  spec TEXT NOT NULL,
  description TEXT,
  price_inr INTEGER NOT NULL CHECK (price_inr > 0),
  stock_count INTEGER NOT NULL DEFAULT 0 CHECK (stock_count >= 0),
  in_stock BOOLEAN GENERATED ALWAYS AS (stock_count > 0) STORED,
  is_active BOOLEAN NOT NULL DEFAULT true,
  image_url TEXT NOT NULL,
  badge TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Gaming Centre Pre-Bookings
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_ref TEXT NOT NULL UNIQUE,
  zone TEXT NOT NULL CHECK (zone IN ('standard', 'pro', 'bootcamp')),
  booking_date DATE NOT NULL,
  start_time TEXT NOT NULL,
  duration TEXT NOT NULL CHECK (duration IN ('1hr', '3hr', '5hr', 'night')),
  seat_count INTEGER NOT NULL CHECK (seat_count >= 1),
  seat_ids TEXT[] NOT NULL,
  total_inr INTEGER NOT NULL CHECK (total_inr > 0),
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('online', 'venue')),
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('pending', 'confirmed', 'checked_in', 'cancelled', 'completed')),
  razorpay_order_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for fast double-booking overlap checks on (zone, booking_date, start_time)
CREATE INDEX IF NOT EXISTS idx_bookings_slot_lookup
  ON public.bookings (zone, booking_date, start_time)
  WHERE status IN ('pending', 'confirmed', 'checked_in');

-- 3. Store Orders
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_ref TEXT NOT NULL UNIQUE,
  items JSONB NOT NULL,
  pincode TEXT NOT NULL CHECK (pincode ~ '^[1-9][0-9]{5}$'),
  total_inr INTEGER NOT NULL CHECK (total_inr > 0),
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  order_status TEXT NOT NULL DEFAULT 'pending' CHECK (order_status IN ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  razorpay_order_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
