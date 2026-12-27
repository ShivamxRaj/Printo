-- Printo Permanent Database Schema for Supabase (PostgreSQL)
-- Run this once in Supabase Dashboard -> SQL Editor

CREATE TABLE IF NOT EXISTS public.printo_shops (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.printo_orders (
  id TEXT PRIMARY KEY,
  shop_id TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  data JSONB NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_printo_orders_shop_id ON public.printo_orders(shop_id);
CREATE INDEX IF NOT EXISTS idx_printo_orders_created_at ON public.printo_orders(created_at DESC);

-- Enable Row Level Security (RLS) with no public policies:
-- Blocks all anonymous/browser access; only the Node.js backend (service_role key) can read/write.
ALTER TABLE public.printo_shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.printo_orders ENABLE ROW LEVEL SECURITY;

-- Explicitly grant access ONLY to service_role (keeps anon & authenticated completely blocked)
GRANT ALL ON public.printo_shops TO service_role;
GRANT ALL ON public.printo_orders TO service_role;
