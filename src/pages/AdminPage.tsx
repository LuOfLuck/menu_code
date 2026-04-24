import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { LayoutDashboard, Package, Clock, Folder, Settings, LogOut, ChevronDown, ShoppingCart } from 'lucide-react';
import { DashboardStats } from '@/components/admin/DashboardStats';
import { QuickProductManager } from '@/components/admin/QuickProductManager';
import { CategoryManager } from '@/components/admin/CategoryManager';
import { ProductManager } from '@/components/admin/ProductManager';
import { MenuStyleSelector } from '@/components/admin/MenuStyleSelector';
import { QRGenerator } from '@/components/admin/QRGenerator';
import { RestaurantSettings } from '@/components/admin/RestaurantSettings';
import { OrderManager } from '@/components/admin/OrderManager';
import { getCurrentUser, logout, getDashboardStats } from '@/lib/supabase-api';
import { getRestaurantById, getCategoriesByRestaurant, getProductsByRestaurant } from '@/lib/supabase-api';
import type { Restaurant, Category, Product } from '@/lib/supabase-api';
import { Helmet } from 'react-helmet-async';

interface User {
  id: string;
  email: string;
  restaurant_id: string;
  role: 'system_admin' | 'restaurant_owner';
}

export function AdminPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [stats, setStats] = useState({
    totalProducts: 0,
    availableProducts: 0,
    unavailableProducts: 0,
    totalCategories: 0,
  });
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      navigate('/login');
      return;
    }

    setUser(currentUser);

    let restaurantId = currentUser.restaurant_id;
    
    // Si es system_admin y no tiene restaurante asignado, mostrar el primero
    if (currentUser.role === 'system_admin' && !restaurantId) {
      // TODO: Implementar selección de restaurante para admins
      // Por ahora, no cargamos ningún restaurante
      setLoading(false);
      return;
    }

    if (restaurantId) {
      const [rest, cats, prods, statsData] = await Promise.all([
        getRestaurantById(restaurantId),
        getCategoriesByRestaurant(restaurantId),
        getProductsByRestaurant(restaurantId),
        getDashboardStats(restaurantId),
      ]);

      if (rest) {
        setRestaurant(rest);
        setCategories(cats);
        setProducts(prods);
        setStats(statsData);
      }
    }

    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Cargando...</p>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <h1 className="text-2xl font-bold mb-4">No hay restaurante asignado</h1>
        <p className="text-gray-600 mb-4">Contacta al administrador del sistema.</p>
        <Button onClick={handleLogout}>Cerrar Sesión</Button>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Panel de Administración | Menú Digital</title>
        <meta name="description" content="Gestiona tu menú, productos, categorías y configura tu carta QR." />
        {/* No indexar panel admin */}
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div 
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                style={{ backgroundColor: restaurant.primary_color }}
              >
                {restaurant.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="font-semibold text-lg">{restaurant.name}</h1>
                <p className="text-xs text-gray-500">Panel de Administración</p>
              </div>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2">
                  <Avatar className="w-8 h-8">
                    <AvatarFallback>{user?.email.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <span className="hidden sm:inline text-sm">{user?.email}</span>
                  <ChevronDown className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                  <LogOut className="w-4 h-4 mr-2" />
                  Cerrar Sesión
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="grid grid-cols-3 sm:grid-cols-6 w-full h-auto">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="orders" className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">Pedidos</span>
            </TabsTrigger>
            <TabsTrigger value="quick" className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span className="hidden sm:inline">Rápido</span>
            </TabsTrigger>
            <TabsTrigger value="products" className="flex items-center gap-2">
              <Package className="w-4 h-4" />
              <span className="hidden sm:inline">Productos</span>
            </TabsTrigger>
            <TabsTrigger value="categories" className="flex items-center gap-2">
              <Folder className="w-4 h-4" />
              <span className="hidden sm:inline">Categorías</span>
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Ajustes</span>
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            <DashboardStats stats={stats} restaurantId={restaurant.id} />
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <QuickProductManager
                products={products}
                categories={categories}
                onUpdate={loadData}
              />
              <QRGenerator
                slug={restaurant.slug}
                restaurantName={restaurant.name}
              />
            </div>
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders">
            <OrderManager restaurantId={restaurant.id} />
          </TabsContent>

          {/* Quick Management Tab */}
          <TabsContent value="quick">
            <QuickProductManager
              products={products}
              categories={categories}
              onUpdate={loadData}
            />
          </TabsContent>

          {/* Products Tab */}
          <TabsContent value="products">
            <ProductManager
              products={products}
              categories={categories}
              restaurantId={restaurant.id}
              onUpdate={loadData}
            />
          </TabsContent>

          {/* Categories Tab */}
          <TabsContent value="categories">
            <CategoryManager
              categories={categories}
              restaurantId={restaurant.id}
              onUpdate={loadData}
            />
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
              <MenuStyleSelector
                restaurant={restaurant}
                onUpdate={loadData}
              />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <RestaurantSettings
                restaurant={restaurant}
                onUpdate={loadData}
              />
              <QRGenerator
                slug={restaurant.slug}
                restaurantName={restaurant.name}
              />
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
    </>
  );
}
