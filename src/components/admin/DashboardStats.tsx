import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, CheckCircle, XCircle, Folder, ShoppingCart, Clock, ChefHat, Eye } from 'lucide-react';
import { getRestaurantOrders } from '@/lib/supabase-api-orders';

interface DashboardStatsProps {
  stats: {
    totalProducts: number;
    availableProducts: number;
    unavailableProducts: number;
    totalCategories: number;
  };
  restaurantId?: string;
}

export function DashboardStats({ stats, restaurantId }: DashboardStatsProps) {
  const [orderStats, setOrderStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    preparingOrders: 0,
    newOrders: 0,
    cancelledOrders: 0,
  });

  useEffect(() => {
    if (restaurantId) {
      loadOrderStats();
      // Actualizar cada 30 segundos
      const interval = setInterval(loadOrderStats, 30000);
      return () => clearInterval(interval);
    }
  }, [restaurantId]);

  const loadOrderStats = async () => {
    if (!restaurantId) return;
    
    const { orders } = await getRestaurantOrders(restaurantId);
    if (orders) {
      setOrderStats({
        totalOrders: orders.length,
        pendingOrders: orders.filter(o => o.status === 'pending').length,
        preparingOrders: orders.filter(o => o.status === 'preparing').length,
        newOrders: orders.filter(o => o.status === 'pending' && !o.viewed_by_restaurant).length,
        cancelledOrders: orders.filter(o => o.status === 'cancelled').length,
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* Order Stats - Solo si hay restaurantId */}
      {restaurantId && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <Card className={orderStats.newOrders > 0 ? 'border-red-300 ring-1 ring-red-300' : ''}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {orderStats.newOrders > 0 ? '¡Nuevos Pedidos!' : 'Nuevos Pedidos'}
              </CardTitle>
              <div className="relative">
                <Eye className={`h-4 w-4 ${orderStats.newOrders > 0 ? 'text-red-500' : 'text-muted-foreground'}`} />
                {orderStats.newOrders > 0 && (
                  <span className="absolute -top-2 -right-2 w-4 h-4 bg-red-500 rounded-full text-white text-[10px] flex items-center justify-center animate-pulse">
                    {orderStats.newOrders}
                  </span>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${orderStats.newOrders > 0 ? 'text-red-600' : ''}`}>
                {orderStats.newOrders}
              </div>
              <p className="text-xs text-gray-500">Por revisar</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
              <Clock className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{orderStats.pendingOrders}</div>
              <p className="text-xs text-gray-500">Esperando confirmación</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">En Preparación</CardTitle>
              <ChefHat className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{orderStats.preparingOrders}</div>
              <p className="text-xs text-gray-500">Cocina activa</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Pedidos</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{orderStats.totalOrders}</div>
              <p className="text-xs text-gray-500">Histórico</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Cancelados</CardTitle>
              <XCircle className="h-4 w-4 text-gray-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-600">{orderStats.cancelledOrders}</div>
              <p className="text-xs text-gray-500">Por clientes</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Product Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Productos</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalProducts}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Disponibles</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.availableProducts}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Agotados</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.unavailableProducts}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Categorías</CardTitle>
            <Folder className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalCategories}</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}