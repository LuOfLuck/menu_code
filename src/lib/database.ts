// Tipos para localStorage (fallback cuando no hay Supabase)

export interface Restaurant {
  id: string;
  slug: string;
  name: string;
  logo_url?: string;
  primary_color: string;
  whatsapp_number: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  restaurant_id: string;
  name: string;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  category_id: string;
  restaurant_id: string;
  name: string;
  description?: string;
  price: number;
  image_url?: string;
  is_available: boolean;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  restaurant_id: string;
  email: string;
  password: string;
  role: 'system_admin' | 'restaurant_owner';
  created_at: string;
  updated_at: string;
}

// Claves para localStorage
const KEYS = {
  restaurants: 'menu_digital_restaurants',
  categories: 'menu_digital_categories',
  products: 'menu_digital_products',
  users: 'menu_digital_users',
  session: 'menu_digital_session',
};

// Helper para generar IDs únicos
export const generateId = (): string => {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

// Helper para obtener timestamp actual
export const now = (): string => new Date().toISOString();

// ==================== RESTAURANTS ====================

export const getRestaurants = (): Restaurant[] => {
  const data = localStorage.getItem(KEYS.restaurants);
  return data ? JSON.parse(data) : [];
};

export const getRestaurantById = (id: string): Restaurant | undefined => {
  return getRestaurants().find(r => r.id === id);
};

export const getRestaurantBySlug = (slug: string): Restaurant | undefined => {
  return getRestaurants().find(r => r.slug === slug && r.is_active);
};

export const createRestaurant = (restaurant: Omit<Restaurant, 'id' | 'created_at' | 'updated_at'>): Restaurant => {
  const restaurants = getRestaurants();
  const newRestaurant: Restaurant = {
    ...restaurant,
    id: generateId(),
    created_at: now(),
    updated_at: now(),
  };
  restaurants.push(newRestaurant);
  localStorage.setItem(KEYS.restaurants, JSON.stringify(restaurants));
  return newRestaurant;
};

export const updateRestaurant = (id: string, updates: Partial<Restaurant>): Restaurant | null => {
  const restaurants = getRestaurants();
  const index = restaurants.findIndex(r => r.id === id);
  if (index === -1) return null;
  
  restaurants[index] = {
    ...restaurants[index],
    ...updates,
    updated_at: now(),
  };
  localStorage.setItem(KEYS.restaurants, JSON.stringify(restaurants));
  return restaurants[index];
};

export const deleteRestaurant = (id: string): boolean => {
  const restaurants = getRestaurants();
  const filtered = restaurants.filter(r => r.id !== id);
  if (filtered.length === restaurants.length) return false;
  localStorage.setItem(KEYS.restaurants, JSON.stringify(filtered));
  return true;
};

// ==================== CATEGORIES ====================

export const getCategories = (): Category[] => {
  const data = localStorage.getItem(KEYS.categories);
  return data ? JSON.parse(data) : [];
};

export const getCategoriesByRestaurant = (restaurantId: string): Category[] => {
  return getCategories()
    .filter(c => c.restaurant_id === restaurantId)
    .sort((a, b) => a.order_index - b.order_index);
};

export const createCategory = (category: Omit<Category, 'id' | 'created_at' | 'updated_at'>): Category => {
  const categories = getCategories();
  const newCategory: Category = {
    ...category,
    id: generateId(),
    created_at: now(),
    updated_at: now(),
  };
  categories.push(newCategory);
  localStorage.setItem(KEYS.categories, JSON.stringify(categories));
  return newCategory;
};

export const updateCategory = (id: string, updates: Partial<Category>): Category | null => {
  const categories = getCategories();
  const index = categories.findIndex(c => c.id === id);
  if (index === -1) return null;
  
  categories[index] = {
    ...categories[index],
    ...updates,
    updated_at: now(),
  };
  localStorage.setItem(KEYS.categories, JSON.stringify(categories));
  return categories[index];
};

export const deleteCategory = (id: string): boolean => {
  const categories = getCategories();
  const filtered = categories.filter(c => c.id !== id);
  if (filtered.length === categories.length) return false;
  localStorage.setItem(KEYS.categories, JSON.stringify(filtered));
  // También eliminar productos asociados
  const products = getProducts().filter(p => p.category_id !== id);
  localStorage.setItem(KEYS.products, JSON.stringify(products));
  return true;
};

// ==================== PRODUCTS ====================

export const getProducts = (): Product[] => {
  const data = localStorage.getItem(KEYS.products);
  return data ? JSON.parse(data) : [];
};

export const getProductsByRestaurant = (restaurantId: string): Product[] => {
  return getProducts().filter(p => p.restaurant_id === restaurantId);
};

export const getProductsByCategory = (categoryId: string): Product[] => {
  return getProducts()
    .filter(p => p.category_id === categoryId)
    .sort((a, b) => a.name.localeCompare(b.name));
};

export const getAvailableProductsByRestaurant = (restaurantId: string): Product[] => {
  return getProducts().filter(p => p.restaurant_id === restaurantId && p.is_available);
};

export const createProduct = (product: Omit<Product, 'id' | 'created_at' | 'updated_at'>): Product => {
  const products = getProducts();
  const newProduct: Product = {
    ...product,
    id: generateId(),
    created_at: now(),
    updated_at: now(),
  };
  products.push(newProduct);
  localStorage.setItem(KEYS.products, JSON.stringify(products));
  return newProduct;
};

export const updateProduct = (id: string, updates: Partial<Product>): Product | null => {
  const products = getProducts();
  const index = products.findIndex(p => p.id === id);
  if (index === -1) return null;
  
  products[index] = {
    ...products[index],
    ...updates,
    updated_at: now(),
  };
  localStorage.setItem(KEYS.products, JSON.stringify(products));
  return products[index];
};

export const deleteProduct = (id: string): boolean => {
  const products = getProducts();
  const filtered = products.filter(p => p.id !== id);
  if (filtered.length === products.length) return false;
  localStorage.setItem(KEYS.products, JSON.stringify(filtered));
  return true;
};

export const toggleProductAvailability = (id: string): Product | null => {
  const product = getProducts().find(p => p.id === id);
  if (!product) return null;
  return updateProduct(id, { is_available: !product.is_available });
};

// ==================== USERS ====================

export const getUsers = (): User[] => {
  const data = localStorage.getItem(KEYS.users);
  return data ? JSON.parse(data) : [];
};

export const getUserByEmail = (email: string): User | undefined => {
  return getUsers().find(u => u.email === email);
};

export const getUserById = (id: string): User | undefined => {
  return getUsers().find(u => u.id === id);
};

export const createUser = (user: Omit<User, 'id' | 'created_at' | 'updated_at'>): User => {
  const users = getUsers();
  const newUser: User = {
    ...user,
    id: generateId(),
    created_at: now(),
    updated_at: now(),
  };
  users.push(newUser);
  localStorage.setItem(KEYS.users, JSON.stringify(users));
  return newUser;
};

export const updateUser = (id: string, updates: Partial<User>): User | null => {
  const users = getUsers();
  const index = users.findIndex(u => u.id === id);
  if (index === -1) return null;
  
  users[index] = {
    ...users[index],
    ...updates,
    updated_at: now(),
  };
  localStorage.setItem(KEYS.users, JSON.stringify(users));
  return users[index];
};

export const deleteUser = (id: string): boolean => {
  const users = getUsers();
  const filtered = users.filter(u => u.id !== id);
  if (filtered.length === users.length) return false;
  localStorage.setItem(KEYS.users, JSON.stringify(filtered));
  return true;
};

// ==================== SESSION ====================

export const getSession = () => {
  const data = localStorage.getItem(KEYS.session);
  if (!data) return null;
  const session = JSON.parse(data);
  if (session.expires_at < Date.now()) {
    localStorage.removeItem(KEYS.session);
    return null;
  }
  return session;
};

export const setSession = (user: User) => {
  const session = {
    user,
    token: generateId(),
    expires_at: Date.now() + 24 * 60 * 60 * 1000, // 24 horas
  };
  localStorage.setItem(KEYS.session, JSON.stringify(session));
  return session;
};

export const clearSession = () => {
  localStorage.removeItem(KEYS.session);
};

// ==================== INITIAL DATA ====================

export const initializeDemoData = () => {
  // Verificar si ya hay datos
  if (getRestaurants().length > 0) return;

  // Crear restaurante de demo
  const restaurant = createRestaurant({
    slug: 'la-pizzeria-de-lucas',
    name: 'La Pizzería de Lucas',
    logo_url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=200&h=200&fit=crop',
    primary_color: '#E63946',
    whatsapp_number: '5491123456789',
    is_active: true,
  });

  // Crear categorías
  const categories = [
    createCategory({ restaurant_id: restaurant.id, name: 'Pizzas', order_index: 0 }),
    createCategory({ restaurant_id: restaurant.id, name: 'Empanadas', order_index: 1 }),
    createCategory({ restaurant_id: restaurant.id, name: 'Bebidas', order_index: 2 }),
    createCategory({ restaurant_id: restaurant.id, name: 'Postres', order_index: 3 }),
  ];

  // Crear productos
  // Pizzas
  createProduct({
    category_id: categories[0].id,
    restaurant_id: restaurant.id,
    name: 'Muzzarella Especial',
    description: 'Salsa de tomate, muzzarella, jamón, morrones y aceitunas',
    price: 8500,
    image_url: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&h=300&fit=crop',
    is_available: true,
  });
  createProduct({
    category_id: categories[0].id,
    restaurant_id: restaurant.id,
    name: 'Napolitana',
    description: 'Salsa de tomate, muzzarella, tomate fresco, ajo y albahaca',
    price: 7800,
    image_url: 'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=400&h=300&fit=crop',
    is_available: true,
  });
  createProduct({
    category_id: categories[0].id,
    restaurant_id: restaurant.id,
    name: 'Fugazzeta',
    description: 'Muzzarella, cebolla caramelizada y aceite de oliva',
    price: 8200,
    image_url: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=300&fit=crop',
    is_available: true,
  });
  createProduct({
    category_id: categories[0].id,
    restaurant_id: restaurant.id,
    name: 'Cuatro Quesos',
    description: 'Muzzarella, roquefort, parmesano y provolone',
    price: 9200,
    image_url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=300&fit=crop',
    is_available: false,
  });

  // Empanadas
  createProduct({
    category_id: categories[1].id,
    restaurant_id: restaurant.id,
    name: 'Empanada de Carne',
    description: 'Carne picada, cebolla, morrón, huevo y aceitunas',
    price: 1200,
    image_url: 'https://images.unsplash.com/photo-1600891964092-4316c288032e?w=400&h=300&fit=crop',
    is_available: true,
  });
  createProduct({
    category_id: categories[1].id,
    restaurant_id: restaurant.id,
    name: 'Empanada de Pollo',
    description: 'Pollo desmenuzado con salsa blanca y verdeo',
    price: 1200,
    image_url: 'https://images.unsplash.com/photo-1600891964599-f61ba0e24092?w=400&h=300&fit=crop',
    is_available: true,
  });
  createProduct({
    category_id: categories[1].id,
    restaurant_id: restaurant.id,
    name: 'Empanada de Jamón y Queso',
    description: 'Jamón cocido y muzzarella',
    price: 1100,
    image_url: 'https://images.unsplash.com/photo-1600891964092-4316c288032e?w=400&h=300&fit=crop',
    is_available: true,
  });

  // Bebidas
  createProduct({
    category_id: categories[2].id,
    restaurant_id: restaurant.id,
    name: 'Coca-Cola 500ml',
    description: 'Gaseosa sabor cola',
    price: 800,
    image_url: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400&h=300&fit=crop',
    is_available: true,
  });
  createProduct({
    category_id: categories[2].id,
    restaurant_id: restaurant.id,
    name: 'Sprite 500ml',
    description: 'Gaseosa lima-limón',
    price: 800,
    image_url: 'https://images.unsplash.com/photo-1625772299848-391b6a87d7b3?w=400&h=300&fit=crop',
    is_available: true,
  });
  createProduct({
    category_id: categories[2].id,
    restaurant_id: restaurant.id,
    name: 'Agua Mineral',
    description: 'Agua sin gas 500ml',
    price: 600,
    image_url: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=400&h=300&fit=crop',
    is_available: true,
  });
  createProduct({
    category_id: categories[2].id,
    restaurant_id: restaurant.id,
    name: 'Cerveza Artesanal',
    description: 'IPA rubia 500ml',
    price: 1500,
    image_url: 'https://images.unsplash.com/photo-1608270586620-248524c67de9?w=400&h=300&fit=crop',
    is_available: true,
  });

  // Postres
  createProduct({
    category_id: categories[3].id,
    restaurant_id: restaurant.id,
    name: 'Tiramisú',
    description: 'Clásico postre italiano con café y mascarpone',
    price: 2500,
    image_url: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400&h=300&fit=crop',
    is_available: true,
  });
  createProduct({
    category_id: categories[3].id,
    restaurant_id: restaurant.id,
    name: 'Helado Artesanal',
    description: '2 bochas a elección',
    price: 1800,
    image_url: 'https://images.unsplash.com/photo-1560008581-09826d1de69e?w=400&h=300&fit=crop',
    is_available: true,
  });

  // Crear usuario admin
  createUser({
    restaurant_id: restaurant.id,
    email: 'admin@pizzeria.com',
    password: 'admin123',
    role: 'restaurant_owner',
  });

  // Crear usuario system admin
  createUser({
    restaurant_id: '',
    email: 'sistema@menudigital.com',
    password: 'sistema123',
    role: 'system_admin',
  });
};
