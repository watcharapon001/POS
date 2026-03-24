-- Create Schema
CREATE SCHEMA IF NOT EXISTS pos;
GRANT USAGE ON SCHEMA pos TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA pos TO anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA pos TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA pos TO anon, authenticated, service_role;

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA pos GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA pos GRANT ALL ON ROUTINES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA pos GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;

-- Set Default Search Path
SET search_path TO pos, public;

-- Create Tables
CREATE TABLE pos.categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE pos.products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  price DECIMAL NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  barcode TEXT,
  category_id UUID REFERENCES pos.categories(id) ON DELETE SET NULL,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE pos.orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  total_amount DECIMAL NOT NULL,
  payment_method TEXT NOT NULL,
  status TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE pos.order_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID REFERENCES pos.orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES pos.products(id) ON DELETE RESTRICT,
  quantity INTEGER NOT NULL,
  price DECIMAL NOT NULL
);

CREATE TABLE pos.users (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'cashier'))
);

-- Enable RLS
ALTER TABLE pos.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.users ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view own orders" ON pos.orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admin full access orders" ON pos.orders FOR ALL USING (
  EXISTS (SELECT 1 FROM pos.users WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Insert own order" ON pos.orders FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Anyone can view products" ON pos.products FOR SELECT USING (true);
CREATE POLICY "Admin can manage products" ON pos.products FOR ALL USING (
  EXISTS (SELECT 1 FROM pos.users WHERE id = auth.uid() AND role = 'admin')
);

CREATE POLICY "Anyone can view categories" ON pos.categories FOR SELECT USING (true);
CREATE POLICY "Admin can manage categories" ON pos.categories FOR ALL USING (
  EXISTS (SELECT 1 FROM pos.users WHERE id = auth.uid() AND role = 'admin')
);

CREATE POLICY "Users can view own order items" ON pos.order_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM pos.orders WHERE pos.orders.id = pos.order_items.order_id AND pos.orders.user_id = auth.uid())
);
CREATE POLICY "Admin full access order items" ON pos.order_items FOR ALL USING (
  EXISTS (SELECT 1 FROM pos.users WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Insert own order items" ON pos.order_items FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM pos.orders WHERE pos.orders.id = pos.order_items.order_id AND pos.orders.user_id = auth.uid())
);

CREATE POLICY "Users can view own profile" ON pos.users FOR SELECT USING (auth.uid() = id);
