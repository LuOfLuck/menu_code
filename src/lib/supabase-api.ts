import { supabase, isSupabaseConfigured, handleSupabaseError } from './supabase';
import * as localDb from './database';

// ============================================
// MODO DE OPERACIÓN
// ============================================
const useSupabase = isSupabaseConfigured();

// Tipos simplificados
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
  menu_style?: string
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

export interface CategoryWithProducts extends Category {
  products: Product[];
}

export interface MenuData {
  restaurant: Restaurant;
  categories: CategoryWithProducts[];
}

export interface DashboardStats {
  totalProducts: number;
  availableProducts: number;
  unavailableProducts: number;
  totalCategories: number;
}

// ============================================
// AUTENTICACIÓN
// ============================================

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  user?: {
    id: string;
    email: string;
    restaurant_id: string;
    role: 'system_admin' | 'restaurant_owner';
  };
  error?: string;
}

export const login = async (credentials: LoginCredentials): Promise<LoginResponse> => {
  if (!useSupabase) {
    // Fallback a localStorage
    const localUser = localDb.getUserByEmail(credentials.email);
    if (!localUser) {
      return { success: false, error: 'Usuario no encontrado' };
    }
    if (localUser.password !== credentials.password) {
      return { success: false, error: 'Contraseña incorrecta' };
    }
    localDb.setSession(localUser);
    return { 
      success: true, 
      user: {
        id: localUser.id,
        email: localUser.email,
        restaurant_id: localUser.restaurant_id,
        role: localUser.role,
      }
    };
  }

  try {
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: credentials.email,
      password: credentials.password,
    });

    if (authError) {
      return { success: false, error: handleSupabaseError(authError) };
    }

    if (!authData.user) {
      return { success: false, error: 'Error al iniciar sesión' };
    }

    const { data: userRestaurant } = await supabase
      .from('user_restaurants')
      .select('*')
      .eq('user_id', authData.user.id)
      .single();

    return {
      success: true,
      user: {
        id: authData.user.id,
        email: authData.user.email!,
        restaurant_id: userRestaurant?.restaurant_id || '',
        role: userRestaurant?.role || 'restaurant_owner',
      }
    };
  } catch (error) {
    return { success: false, error: handleSupabaseError(error) };
  }
};

export const logout = async (): Promise<void> => {
  if (!useSupabase) {
    localDb.clearSession();
    return;
  }
  await supabase.auth.signOut();
};

export const getCurrentUser = async () => {
  if (!useSupabase) {
    const session = localDb.getSession();
    return session?.user || null;
  }

  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) return null;

  const { data: userRestaurant } = await supabase
    .from('user_restaurants')
    .select('*')
    .eq('user_id', user.id)
    .single();

  return {
    id: user.id,
    email: user.email!,
    restaurant_id: userRestaurant?.restaurant_id || '',
    role: userRestaurant?.role || 'restaurant_owner',
  };
};

export const isAuthenticated = async (): Promise<boolean> => {
  const user = await getCurrentUser();
  return user !== null;
};

// ============================================
// RESTAURANTS
// ============================================

export const getRestaurantBySlug = async (slug: string): Promise<Restaurant | null> => {
  if (!useSupabase) {
    return localDb.getRestaurantBySlug(slug) || null;
  }

  const { data, error } = await supabase
    .from('restaurants')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .single();

  if (error) return null;
  return data as Restaurant;
};

export const getRestaurantById = async (id: string): Promise<Restaurant | null> => {
  if (!useSupabase) {
    return localDb.getRestaurantById(id) || null;
  }

  const { data, error } = await supabase
    .from('restaurants')
    .select('*')
    .eq('id', id)
    .single();

  if (error) return null;
  return data as Restaurant;
};

export const createRestaurant = async (data: {
  slug: string;
  name: string;
  primary_color: string;
  whatsapp_number: string;
  logo_url?: string;
}): Promise<Restaurant | null> => {
  if (!useSupabase) {
    return localDb.createRestaurant({ ...data, is_active: true });
  }

  const { data: restaurant, error } = await supabase
    .from('restaurants')
    .insert([{ ...data, is_active: true }])
    .select()
    .single();

  if (error) {
    console.error('Error creating restaurant:', error);
    return null;
  }

  return restaurant as Restaurant;
};

export const updateRestaurant = async (id: string, updates: Partial<Restaurant>): Promise<Restaurant | null> => {
  if (!useSupabase) {
    return localDb.updateRestaurant(id, updates);
  }

  const { data, error } = await supabase
    .from('restaurants')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating restaurant:', error);
    return null;
  }

  return data as Restaurant;
};

// ============================================
// CATEGORIES
// ============================================

export const getCategoriesByRestaurant = async (restaurantId: string): Promise<Category[]> => {
  if (!useSupabase) {
    return localDb.getCategoriesByRestaurant(restaurantId);
  }

  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .order('order_index', { ascending: true });

  if (error) {
    console.error('Error getting categories:', error);
    return [];
  }

  return (data || []) as Category[];
};

export const createCategory = async (data: {
  restaurant_id: string;
  name: string;
  order_index: number;
}): Promise<Category | null> => {
  if (!useSupabase) {
    return localDb.createCategory(data);
  }

  const { data: category, error } = await supabase
    .from('categories')
    .insert([data])
    .select()
    .single();

  if (error) {
    console.error('Error creating category:', error);
    return null;
  }

  return category as Category;
};

export const updateCategory = async (id: string, updates: Partial<Category>): Promise<Category | null> => {
  if (!useSupabase) {
    return localDb.updateCategory(id, updates);
  }

  const { data, error } = await supabase
    .from('categories')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating category:', error);
    return null;
  }

  return data as Category;
};

export const deleteCategory = async (id: string): Promise<boolean> => {
  if (!useSupabase) {
    return localDb.deleteCategory(id);
  }

  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting category:', error);
    return false;
  }

  return true;
};

// ============================================
// PRODUCTS
// ============================================

export const getProductsByRestaurant = async (restaurantId: string): Promise<Product[]> => {
  if (!useSupabase) {
    return localDb.getProductsByRestaurant(restaurantId);
  }

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .order('name', { ascending: true });

  if (error) {
    console.error('Error getting products:', error);
    return [];
  }

  return (data || []) as Product[];
};

export const getAvailableProductsByRestaurant = async (restaurantId: string): Promise<Product[]> => {
  if (!useSupabase) {
    return localDb.getAvailableProductsByRestaurant(restaurantId);
  }

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .eq('is_available', true)
    .order('name', { ascending: true });

  if (error) {
    console.error('Error getting available products:', error);
    return [];
  }

  return (data || []) as Product[];
};

export const createProduct = async (data: {
  restaurant_id: string;
  category_id: string;
  name: string;
  description?: string;
  price: number;
  image_url?: string;
  is_available?: boolean;
}): Promise<Product | null> => {
  if (!useSupabase) {
    return localDb.createProduct({ ...data, is_available: data.is_available ?? true });
  }

  const { data: product, error } = await supabase
    .from('products')
    .insert([{ ...data, is_available: data.is_available ?? true }])
    .select()
    .single();

  if (error) {
    console.error('Error creating product:', error);
    return null;
  }

  return product as Product;
};

export const updateProduct = async (id: string, updates: Partial<Product>): Promise<Product | null> => {
  if (!useSupabase) {
    return localDb.updateProduct(id, updates);
  }

  const { data, error } = await supabase
    .from('products')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating product:', error);
    return null;
  }

  return data as Product;
};

export const deleteProduct = async (id: string): Promise<boolean> => {
  if (!useSupabase) {
    return localDb.deleteProduct(id);
  }

  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting product:', error);
    return false;
  }

  return true;
};

export const toggleProductAvailability = async (id: string): Promise<Product | null> => {
  if (!useSupabase) {
    return localDb.toggleProductAvailability(id);
  }

  const { data: current } = await supabase
    .from('products')
    .select('is_available')
    .eq('id', id)
    .single();

  if (!current) return null;

  const { data, error } = await supabase
    .from('products')
    .update({ is_available: !current.is_available })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error toggling product availability:', error);
    return null;
  }

  return data as Product;
};

// ============================================
// MENU (Combinado)
// ============================================

export const getMenuBySlug = async (slug: string): Promise<MenuData | null> => {
  if (!useSupabase) {
    const restaurant = localDb.getRestaurantBySlug(slug);
    if (!restaurant) return null;

    const categories = localDb.getCategoriesByRestaurant(restaurant.id);
    const products = localDb.getAvailableProductsByRestaurant(restaurant.id);

    const categoriesWithProducts: CategoryWithProducts[] = categories.map(category => ({
      ...category,
      products: products.filter(p => p.category_id === category.id),
    })).filter(c => c.products.length > 0);

    return { restaurant, categories: categoriesWithProducts };
  }

  const { data: restaurant, error: restError } = await supabase
    .from('restaurants')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .single();

  if (restError || !restaurant) {
    console.error('Error getting menu restaurant:', restError);
    return null;
  }

  const { data: categories, error: catError } = await supabase
    .from('categories')
    .select('*')
    .eq('restaurant_id', restaurant.id)
    .order('order_index', { ascending: true });

  if (catError) {
    console.error('Error getting menu categories:', catError);
  }

  const { data: products, error: prodError } = await supabase
    .from('products')
    .select('*')
    .eq('restaurant_id', restaurant.id)
    .eq('is_available', true)
    .order('name', { ascending: true });

  if (prodError) {
    console.error('Error getting menu products:', prodError);
  }

  const productsList = (products || []) as Product[];

  const categoriesWithProducts: CategoryWithProducts[] = ((categories || []) as Category[])
    .map(category => ({
      ...category,
      products: productsList.filter(p => p.category_id === category.id),
    }))
    .filter(c => c.products.length > 0);

  return { restaurant: restaurant as Restaurant, categories: categoriesWithProducts };
};

// ============================================
// DASHBOARD STATS
// ============================================

export const getDashboardStats = async (restaurantId: string): Promise<DashboardStats> => {
  if (!useSupabase) {
    const products = localDb.getProductsByRestaurant(restaurantId);
    const categories = localDb.getCategoriesByRestaurant(restaurantId);
    
    return {
      totalProducts: products.length,
      availableProducts: products.filter(p => p.is_available).length,
      unavailableProducts: products.filter(p => !p.is_available).length,
      totalCategories: categories.length,
    };
  }

  const { data: products, error: prodError } = await supabase
    .from('products')
    .select('is_available')
    .eq('restaurant_id', restaurantId);

  if (prodError) {
    console.error('Error getting stats products:', prodError);
  }

  const { count: categoriesCount, error: catError } = await supabase
    .from('categories')
    .select('*', { count: 'exact', head: true })
    .eq('restaurant_id', restaurantId);

  if (catError) {
    console.error('Error getting stats categories:', catError);
  }

  const productsList = (products || []) as Product[];

  return {
    totalProducts: productsList.length,
    availableProducts: productsList.filter(p => p.is_available).length,
    unavailableProducts: productsList.filter(p => !p.is_available).length,
    totalCategories: categoriesCount || 0,
  };
};

// ============================================
// QR CODE URL
// ============================================

export const generateQRUrl = (slug: string): string => {
  return `${window.location.origin}/#/menu/${slug}`;
};
