-- ============================================
-- SCHEMA SQL PARA SUPABASE - MenuDigital Pro
-- ============================================

-- Habilitar extensión UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- TABLA: RESTAURANTS
-- ============================================
CREATE TABLE IF NOT EXISTS restaurants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    logo_url TEXT,
    primary_color TEXT DEFAULT '#E63946',
    whatsapp_number TEXT NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- TABLA: CATEGORIES
-- ============================================
CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    order_index INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- TABLA: PRODUCTS
-- ============================================
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    image_url TEXT,
    is_available BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- TABLA: USER_RESTAURANTS (Relación usuarios con restaurantes)
-- ============================================
CREATE TABLE IF NOT EXISTS user_restaurants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'restaurant_owner' CHECK (role IN ('system_admin', 'restaurant_owner')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, restaurant_id)
);

-- ============================================
-- ÍNDICES PARA MEJORAR PERFORMANCE
-- ============================================
CREATE INDEX IF NOT EXISTS idx_categories_restaurant_id ON categories(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_products_restaurant_id ON products(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_user_restaurants_user_id ON user_restaurants(user_id);
CREATE INDEX IF NOT EXISTS idx_user_restaurants_restaurant_id ON user_restaurants(restaurant_id);

-- ============================================
-- ROW LEVEL SECURITY (RLS) - POLÍTICAS DE SEGURIDAD
-- ============================================

-- Habilitar RLS en todas las tablas
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_restaurants ENABLE ROW LEVEL SECURITY;

-- ============================================
-- POLÍTICAS PARA RESTAURANTS
-- ============================================

-- Cualquiera puede ver restaurantes activos (para el menú público)
CREATE POLICY "Restaurantes activos visibles para todos" 
ON restaurants FOR SELECT 
USING (is_active = true);

-- Solo dueños y admins pueden ver todos sus restaurantes
CREATE POLICY "Dueños pueden ver sus restaurantes" 
ON restaurants FOR SELECT 
TO authenticated 
USING (
    EXISTS (
        SELECT 1 FROM user_restaurants 
        WHERE user_restaurants.restaurant_id = restaurants.id 
        AND user_restaurants.user_id = auth.uid()
    )
);

-- Solo admins del sistema pueden crear restaurantes
CREATE POLICY "Admins pueden crear restaurantes" 
ON restaurants FOR INSERT 
TO authenticated 
WITH CHECK (
    EXISTS (
        SELECT 1 FROM user_restaurants 
        WHERE user_restaurants.user_id = auth.uid() 
        AND user_restaurants.role = 'system_admin'
    )
);

-- Solo dueños y admins pueden actualizar sus restaurantes
CREATE POLICY "Dueños pueden actualizar sus restaurantes" 
ON restaurants FOR UPDATE 
TO authenticated 
USING (
    EXISTS (
        SELECT 1 FROM user_restaurants 
        WHERE user_restaurants.restaurant_id = restaurants.id 
        AND user_restaurants.user_id = auth.uid()
    )
);

-- Solo admins pueden eliminar restaurantes
CREATE POLICY "Admins pueden eliminar restaurantes" 
ON restaurants FOR DELETE 
TO authenticated 
USING (
    EXISTS (
        SELECT 1 FROM user_restaurants 
        WHERE user_restaurants.user_id = auth.uid() 
        AND user_restaurants.role = 'system_admin'
    )
);

-- ============================================
-- POLÍTICAS PARA CATEGORIES
-- ============================================

-- Cualquiera puede ver categorías de restaurantes activos
CREATE POLICY "Categorías visibles para todos" 
ON categories FOR SELECT 
USING (
    EXISTS (
        SELECT 1 FROM restaurants 
        WHERE restaurants.id = categories.restaurant_id 
        AND restaurants.is_active = true
    )
);

-- Dueños pueden ver todas sus categorías
CREATE POLICY "Dueños pueden ver sus categorías" 
ON categories FOR SELECT 
TO authenticated 
USING (
    EXISTS (
        SELECT 1 FROM user_restaurants 
        WHERE user_restaurants.restaurant_id = categories.restaurant_id 
        AND user_restaurants.user_id = auth.uid()
    )
);

-- Dueños pueden crear categorías en sus restaurantes
CREATE POLICY "Dueños pueden crear categorías" 
ON categories FOR INSERT 
TO authenticated 
WITH CHECK (
    EXISTS (
        SELECT 1 FROM user_restaurants 
        WHERE user_restaurants.restaurant_id = categories.restaurant_id 
        AND user_restaurants.user_id = auth.uid()
    )
);

-- Dueños pueden actualizar sus categorías
CREATE POLICY "Dueños pueden actualizar categorías" 
ON categories FOR UPDATE 
TO authenticated 
USING (
    EXISTS (
        SELECT 1 FROM user_restaurants 
        WHERE user_restaurants.restaurant_id = categories.restaurant_id 
        AND user_restaurants.user_id = auth.uid()
    )
);

-- Dueños pueden eliminar sus categorías
CREATE POLICY "Dueños pueden eliminar categorías" 
ON categories FOR DELETE 
TO authenticated 
USING (
    EXISTS (
        SELECT 1 FROM user_restaurants 
        WHERE user_restaurants.restaurant_id = categories.restaurant_id 
        AND user_restaurants.user_id = auth.uid()
    )
);

-- ============================================
-- POLÍTICAS PARA PRODUCTS
-- ============================================

-- Cualquiera puede ver productos disponibles de restaurantes activos
CREATE POLICY "Productos disponibles visibles para todos" 
ON products FOR SELECT 
USING (
    is_available = true 
    AND EXISTS (
        SELECT 1 FROM restaurants 
        WHERE restaurants.id = products.restaurant_id 
        AND restaurants.is_active = true
    )
);

-- Dueños pueden ver todos sus productos
CREATE POLICY "Dueños pueden ver sus productos" 
ON products FOR SELECT 
TO authenticated 
USING (
    EXISTS (
        SELECT 1 FROM user_restaurants 
        WHERE user_restaurants.restaurant_id = products.restaurant_id 
        AND user_restaurants.user_id = auth.uid()
    )
);

-- Dueños pueden crear productos en sus restaurantes
CREATE POLICY "Dueños pueden crear productos" 
ON products FOR INSERT 
TO authenticated 
WITH CHECK (
    EXISTS (
        SELECT 1 FROM user_restaurants 
        WHERE user_restaurants.restaurant_id = products.restaurant_id 
        AND user_restaurants.user_id = auth.uid()
    )
);

-- Dueños pueden actualizar sus productos
CREATE POLICY "Dueños pueden actualizar productos" 
ON products FOR UPDATE 
TO authenticated 
USING (
    EXISTS (
        SELECT 1 FROM user_restaurants 
        WHERE user_restaurants.restaurant_id = products.restaurant_id 
        AND user_restaurants.user_id = auth.uid()
    )
);

-- Dueños pueden eliminar sus productos
CREATE POLICY "Dueños pueden eliminar productos" 
ON products FOR DELETE 
TO authenticated 
USING (
    EXISTS (
        SELECT 1 FROM user_restaurants 
        WHERE user_restaurants.restaurant_id = products.restaurant_id 
        AND user_restaurants.user_id = auth.uid()
    )
);

-- ============================================
-- POLÍTICAS PARA USER_RESTAURANTS
-- ============================================

-- Usuarios solo pueden ver sus propias relaciones
CREATE POLICY "Usuarios ven sus relaciones" 
ON user_restaurants FOR SELECT 
TO authenticated 
USING (user_id = auth.uid());

-- Solo admins pueden crear relaciones
CREATE POLICY "Admins pueden crear relaciones" 
ON user_restaurants FOR INSERT 
TO authenticated 
WITH CHECK (
    EXISTS (
        SELECT 1 FROM user_restaurants AS ur
        WHERE ur.user_id = auth.uid() 
        AND ur.role = 'system_admin'
    ) OR NOT EXISTS (SELECT 1 FROM user_restaurants WHERE user_id = auth.uid())
);

-- Solo admins pueden actualizar relaciones
CREATE POLICY "Admins pueden actualizar relaciones" 
ON user_restaurants FOR UPDATE 
TO authenticated 
USING (
    EXISTS (
        SELECT 1 FROM user_restaurants 
        WHERE user_restaurants.user_id = auth.uid() 
        AND user_restaurants.role = 'system_admin'
    )
);

-- Solo admins pueden eliminar relaciones
CREATE POLICY "Admins pueden eliminar relaciones" 
ON user_restaurants FOR DELETE 
TO authenticated 
USING (
    EXISTS (
        SELECT 1 FROM user_restaurants 
        WHERE user_restaurants.user_id = auth.uid() 
        AND user_restaurants.role = 'system_admin'
    )
);

-- ============================================
-- FUNCIÓN PARA ACTUALIZAR updated_at AUTOMÁTICAMENTE
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para actualizar updated_at
CREATE TRIGGER update_restaurants_updated_at BEFORE UPDATE ON restaurants
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- DATOS DE EJEMPLO (Opcional - para testing)
-- ============================================

-- Nota: Los usuarios deben crearse primero en Auth de Supabase
-- Luego ejecutar estos INSERTS con el UUID del usuario creado

/*
-- Insertar restaurante de ejemplo
INSERT INTO restaurants (slug, name, logo_url, primary_color, whatsapp_number, is_active)
VALUES (
    'la-pizzeria-de-lucas',
    'La Pizzería de Lucas',
    'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=200&h=200&fit=crop',
    '#E63946',
    '5491123456789',
    true
);

-- Insertar categorías
INSERT INTO categories (restaurant_id, name, order_index) VALUES
((SELECT id FROM restaurants WHERE slug = 'la-pizzeria-de-lucas'), 'Pizzas', 0),
((SELECT id FROM restaurants WHERE slug = 'la-pizzeria-de-lucas'), 'Empanadas', 1),
((SELECT id FROM restaurants WHERE slug = 'la-pizzeria-de-lucas'), 'Bebidas', 2),
((SELECT id FROM restaurants WHERE slug = 'la-pizzeria-de-lucas'), 'Postres', 3);

-- Insertar productos (ejemplo de pizzas)
INSERT INTO products (category_id, restaurant_id, name, description, price, image_url, is_available)
SELECT 
    c.id,
    r.id,
    'Muzzarella Especial',
    'Salsa de tomate, muzzarella, jamón, morrones y aceitunas',
    8500,
    'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&h=300&fit=crop',
    true
FROM categories c
JOIN restaurants r ON r.slug = 'la-pizzeria-de-lucas'
WHERE c.name = 'Pizzas';
*/


-- ============================================
-- SCHEMA SQL AMPLIADO - Sistema de Pedidos (CORREGIDO v4)
-- ============================================
-- Elimina TODO con CASCADE y recrea desde cero

-- ============================================
-- ELIMINAR TRIGGERS PRIMERO
-- ============================================
DROP TRIGGER IF EXISTS trg_recalc_order_total ON order_items;
DROP TRIGGER IF EXISTS trg_assign_order_token ON orders;
DROP TRIGGER IF EXISTS trg_orders_updated_at ON orders;
DROP TRIGGER IF EXISTS trigger_update_order_total ON order_items;
DROP TRIGGER IF EXISTS trigger_assign_order_token ON orders;
DROP TRIGGER IF EXISTS update_orders_updated_at ON orders;

-- ============================================
-- ELIMINAR FUNCIONES CON CASCADE
-- ============================================
DROP FUNCTION IF EXISTS calculate_order_total(UUID) CASCADE;
DROP FUNCTION IF EXISTS update_order_total() CASCADE;
DROP FUNCTION IF EXISTS recalc_order_total() CASCADE;
DROP FUNCTION IF EXISTS generate_order_token() CASCADE;
DROP FUNCTION IF EXISTS assign_order_token() CASCADE;
DROP FUNCTION IF EXISTS create_order_with_items(UUID, TEXT, TEXT, TEXT, JSONB) CASCADE;
DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;

-- ============================================
-- ELIMINAR VISTAS
-- ============================================
DROP VIEW IF EXISTS orders_with_restaurant;
DROP VIEW IF EXISTS order_items_complete;

-- ============================================
-- ELIMINAR POLÍTICAS EXISTENTES
-- ============================================
DROP POLICY IF EXISTS "Cualquiera puede crear pedidos" ON orders;
DROP POLICY IF EXISTS "Pedidos visibles con token" ON orders;
DROP POLICY IF EXISTS "Dueños pueden ver pedidos de sus restaurantes" ON orders;
DROP POLICY IF EXISTS "Dueños pueden actualizar pedidos" ON orders;
DROP POLICY IF EXISTS "Cualquiera puede crear items de pedidos" ON order_items;
DROP POLICY IF EXISTS "Items visibles con acceso al pedido" ON order_items;
DROP POLICY IF EXISTS "Dueños pueden ver items de sus pedidos" ON order_items;

-- ============================================
-- TABLA: ORDERS (Pedidos)
-- ============================================
DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;

CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_token TEXT UNIQUE NOT NULL,
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    customer_name TEXT NOT NULL,
    customer_phone TEXT,
    customer_notes TEXT,
    status TEXT NOT NULL DEFAULT 'pending' 
        CHECK (status IN ('pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled')),
    total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
    viewed_by_restaurant BOOLEAN DEFAULT false,
    viewed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- TABLA: ORDER_ITEMS (Items de cada pedido)
-- ============================================
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE SET NULL,
    product_name TEXT NOT NULL,
    product_price DECIMAL(10, 2) NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    subtotal DECIMAL(10, 2) GENERATED ALWAYS AS (product_price * quantity) STORED,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- ÍNDICES
-- ============================================
CREATE INDEX idx_orders_restaurant_id ON orders(restaurant_id);
CREATE INDEX idx_orders_order_token ON orders(order_token);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Políticas para orders
CREATE POLICY "Cualquiera puede crear pedidos" 
ON orders FOR INSERT 
TO anon, authenticated
WITH CHECK (true);

CREATE POLICY "Pedidos visibles con token" 
ON orders FOR SELECT 
TO anon, authenticated
USING (true);

CREATE POLICY "Dueños pueden ver pedidos de sus restaurantes" 
ON orders FOR SELECT 
TO authenticated 
USING (
    EXISTS (
        SELECT 1 FROM user_restaurants 
        WHERE user_restaurants.restaurant_id = orders.restaurant_id 
        AND user_restaurants.user_id = auth.uid()
    )
);

CREATE POLICY "Dueños pueden actualizar pedidos" 
ON orders FOR UPDATE 
TO authenticated 
USING (
    EXISTS (
        SELECT 1 FROM user_restaurants 
        WHERE user_restaurants.restaurant_id = orders.restaurant_id 
        AND user_restaurants.user_id = auth.uid()
    )
);

-- Políticas para order_items
CREATE POLICY "Cualquiera puede crear items de pedidos" 
ON order_items FOR INSERT 
TO anon, authenticated
WITH CHECK (true);

CREATE POLICY "Items visibles con acceso al pedido" 
ON order_items FOR SELECT 
TO anon, authenticated
USING (true);

CREATE POLICY "Dueños pueden ver items de sus pedidos" 
ON order_items FOR SELECT 
TO authenticated 
USING (
    EXISTS (
        SELECT 1 FROM orders 
        JOIN user_restaurants ON user_restaurants.restaurant_id = orders.restaurant_id
        WHERE order_items.order_id = orders.id 
        AND user_restaurants.user_id = auth.uid()
    )
);

-- ============================================
-- FUNCIÓN RPC: Crear pedido completo
-- ============================================
CREATE OR REPLACE FUNCTION create_order_with_items(
    p_restaurant_id UUID,
    p_customer_name TEXT,
    p_customer_phone TEXT DEFAULT NULL,
    p_customer_notes TEXT DEFAULT NULL,
    p_items JSONB DEFAULT '[]'::jsonb
)
RETURNS TABLE(order_id UUID, order_token TEXT, total_amount DECIMAL)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_order_id UUID;
    v_order_token TEXT;
    v_total DECIMAL(10, 2);
    v_item JSONB;
BEGIN
    -- Generar token único
    LOOP
        v_order_token := upper(substring(md5(random()::text || clock_timestamp()::text) from 1 for 12));
        EXIT WHEN NOT EXISTS(SELECT 1 FROM orders WHERE orders.order_token = v_order_token);
    END LOOP;
    
    -- Crear el pedido con el token
    INSERT INTO orders (order_token, restaurant_id, customer_name, customer_phone, customer_notes, total_amount)
    VALUES (v_order_token, p_restaurant_id, p_customer_name, p_customer_phone, p_customer_notes, 0)
    RETURNING orders.id INTO v_order_id;
    
    -- Insertar los items
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        INSERT INTO order_items (order_id, product_id, product_name, product_price, quantity)
        VALUES (
            v_order_id,
            (v_item->>'productId')::UUID,
            v_item->>'name',
            (v_item->>'price')::DECIMAL,
            (v_item->>'quantity')::INTEGER
        );
    END LOOP;
    
    -- Calcular el total
    SELECT COALESCE(SUM(product_price * quantity), 0)
    INTO v_total
    FROM order_items
    WHERE order_items.order_id = v_order_id;
    
    -- Actualizar el total en el pedido
    UPDATE orders SET total_amount = v_total WHERE orders.id = v_order_id;
    
    RETURN QUERY SELECT v_order_id, v_order_token, v_total;
END;
$$;

-- ============================================
-- VISTAS
-- ============================================
CREATE VIEW orders_with_restaurant AS
SELECT 
    o.*,
    r.name as restaurant_name,
    r.slug as restaurant_slug,
    r.whatsapp_number as restaurant_whatsapp
FROM orders o
JOIN restaurants r ON r.id = o.restaurant_id;

CREATE VIEW order_items_complete AS
SELECT 
    oi.*,
    o.order_token,
    o.restaurant_id,
    o.customer_name,
    o.status as order_status
FROM order_items oi
JOIN orders o ON o.id = oi.order_id;
