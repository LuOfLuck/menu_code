import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingBag,
  Receipt,
  CheckCircle,
  Clock,
  Package,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import {
  getAnalyticsDashboard,
  getPeriodDates,
  type AnalyticsDashboard,
} from '@/lib/supabase-api-analytics';
import { getCurrentUser } from '@/lib/supabase-api';
import { Helmet } from 'react-helmet-async';

type Period = 'today' | '7days' | '30days' | 'month';

const periodLabels: Record<Period, string> = {
  today: 'Hoy',
  '7days': 'Últimos 7 días',
  '30days': 'Últimos 30 días',
  month: 'Este mes',
};

export function AnalyticsPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<{ restaurant_id: string } | null>(null);
  const [period, setPeriod] = useState<Period>('7days');
  const [data, setData] = useState<AnalyticsDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadUser();
  }, []);

  useEffect(() => {
    if (user?.restaurant_id) {
      loadAnalytics();
    }
  }, [period, user]);

  const loadUser = async () => {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      navigate('/login');
      return;
    }
    setUser(currentUser);
  };

  const loadAnalytics = async () => {
    if (!user?.restaurant_id) return;

    setLoading(true);
    setError(null);

    try {
      const analytics = await getAnalyticsDashboard(user.restaurant_id, period);
      setData(analytics);
    } catch (err: any) {
      setError(err.message || 'Error al cargar las estadísticas');
    } finally {
      setLoading(false);
    }
  };

  // ---- Computed data ----
  const filteredHourData = useMemo(() => {
    if (!data) return [];
    // For "today", show all hours. For longer periods, show hours 8-23 (business hours)
    if (period === 'today') {
      return data.revenueByHour.filter((h) => h.revenue > 0 || h.hour >= 8);
    }
    return data.revenueByHour.filter((h) => h.hour >= 8 && h.hour <= 23);
  }, [data, period]);

  const maxHourRevenue = useMemo(() => {
    if (!filteredHourData.length) return 1;
    return Math.max(...filteredHourData.map((h) => h.revenue), 1);
  }, [filteredHourData]);

  const maxDayRevenue = useMemo(() => {
    if (!data?.revenueByDay.length) return 1;
    return Math.max(...data.revenueByDay.map((d) => d.revenue), 1);
  }, [data]);

  const maxProductRevenue = useMemo(() => {
    if (!data?.topProducts.length) return 1;
    return Math.max(...data.topProducts.map((p) => p.total_revenue), 1);
  }, [data]);

  const statusLabels: Record<string, { label: string; color: string; bg: string }> = {
    pending: { label: 'Pendiente', color: 'text-amber-600', bg: 'bg-amber-600' },
    confirmed: { label: 'Confirmado', color: 'text-blue-600', bg: 'bg-blue-600' },
    preparing: { label: 'En preparación', color: 'text-orange-600', bg: 'bg-orange-600' },
    ready: { label: 'Listo', color: 'text-green-600', bg: 'bg-green-600' },
    delivered: { label: 'Entregado', color: 'text-emerald-600', bg: 'bg-emerald-600' },
    cancelled: { label: 'Cancelado', color: 'text-red-600', bg: 'bg-red-600' },
  };

  const statusOrder = ['delivered', 'confirmed', 'preparing', 'ready', 'pending', 'cancelled'];

  const sortedStatusBreakdown = useMemo(() => {
    if (!data) return [];
    return [...data.statusBreakdown].sort(
      (a, b) => statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status)
    );
  }, [data]);

  if (loading && !data) {
    return <AnalyticsSkeleton />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h1 className="text-xl font-semibold mb-2">Error al cargar estadísticas</h1>
          <p className="text-gray-500 mb-4">{error}</p>
          <div className="flex gap-2 justify-center">
            <Button onClick={loadAnalytics}>Reintentar</Button>
            <Button variant="outline" onClick={() => navigate('/admin')}>
              Volver al Panel
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { revenue, comparisonPrev, revenueByDay, topProducts } = data;
  const periodInfo = getPeriodDates(period);

  return (
    <>
      <Helmet>
        <title>Analytics | Panel de Administración</title>
        <meta name="description" content="Estadísticas de ventas y rendimiento del restaurante." />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white border-b sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <Button variant="outline" size="sm" onClick={() => navigate('/admin')}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Volver al Panel
              </Button>

              <div className="flex items-center gap-3">
                <BarChart3 className="w-5 h-5 text-gray-600" />
                <h1 className="font-semibold text-lg hidden sm:block">Analytics</h1>
              </div>

              <div className="w-24" />
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Period Selector */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {periodInfo.label}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {periodInfo.start.toLocaleDateString('es-AR', {
                  day: '2-digit',
                  month: 'long',
                })}{' '}
                —{' '}
                {periodInfo.end.toLocaleDateString('es-AR', {
                  day: '2-digit',
                  month: 'long',
                })}
              </p>
            </div>

            <Tabs value={period} onValueChange={(v) => setPeriod(v as Period)}>
              <TabsList className="h-10">
                {(Object.keys(periodLabels) as Period[]).map((p) => (
                  <TabsTrigger key={p} value={p} className="text-xs sm:text-sm px-3 sm:px-4">
                    {periodLabels[p]}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <KPICard
              title="Ingresos Totales"
              value={`$${Math.round(revenue.totalRevenue).toLocaleString('es-AR')}`}
              change={comparisonPrev.revenueChange}
              icon={DollarSign}
              iconColor="text-emerald-600"
              iconBg="bg-emerald-50"
              loading={loading}
            />
            <KPICard
              title="Pedidos"
              value={revenue.totalOrders.toString()}
              change={comparisonPrev.ordersChange}
              icon={ShoppingBag}
              iconColor="text-blue-600"
              iconBg="bg-blue-50"
              loading={loading}
            />
            <KPICard
              title="Ticket Promedio"
              value={`$${Math.round(revenue.avgTicket).toLocaleString('es-AR')}`}
              icon={Receipt}
              iconColor="text-violet-600"
              iconBg="bg-violet-50"
              loading={loading}
            />
            <KPICard
              title="Entregados"
              value={revenue.completedOrders.toString()}
              subtitle={`${revenue.cancelledOrders} cancelados`}
              icon={CheckCircle}
              iconColor="text-green-600"
              iconBg="bg-green-50"
              loading={loading}
            />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 mb-8">
            {/* Revenue by Period Chart */}
            <Card className="xl:col-span-2">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-gray-500" />
                    {period === 'today' ? 'Ingresos por Hora' : 'Ingresos por Día'}
                  </CardTitle>
                  <Badge variant="secondary" className="font-normal">
                    ${Math.round(revenue.totalRevenue).toLocaleString('es-AR')} total
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {period === 'today' ? (
                  // Hourly Chart
                  <div className="space-y-2">
                    {filteredHourData.length === 0 ? (
                      <EmptyState message="No hay datos para este período" />
                    ) : (
                      filteredHourData.map((hour) => (
                        <div key={hour.hour} className="flex items-center gap-3">
                          <span className="text-xs text-gray-500 w-10 text-right tabular-nums">
                            {hour.label}
                          </span>
                          <div className="flex-1 h-7 bg-gray-50 rounded-sm overflow-hidden relative">
                            {hour.revenue > 0 && (
                              <div
                                className="h-full bg-emerald-500 rounded-sm transition-all duration-500 ease-out flex items-center justify-end pr-2"
                                style={{
                                  width: `${(hour.revenue / maxHourRevenue) * 100}%`,
                                }}
                              >
                                <span className="text-[10px] text-white font-medium tabular-nums">
                                  {hour.orders > 0 && `${hour.orders}`}
                                </span>
                              </div>
                            )}
                          </div>
                          <span className="text-xs text-gray-600 w-16 text-right tabular-nums">
                            ${Math.round(hour.revenue).toLocaleString('es-AR')}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                    ) : (
                      // Daily Chart
                      <div className="space-y-2">
                        {revenueByDay.length === 0 ? (
                          <EmptyState message="No hay datos para este período" />
                        ) : (
                          revenueByDay.map((day) => (
                            <div key={day.date} className="flex items-center gap-3">
                              <span className="text-xs text-gray-500 w-14 text-right tabular-nums shrink-0">
                                {day.label}
                              </span>
                              <div className="flex-1 h-8 bg-gray-100 rounded-sm overflow-hidden relative">
                                {day.revenue > 0 && (
                                  <div
                                    className="h-full bg-blue-400 rounded-sm transition-all duration-500 ease-out flex items-center justify-end pr-2"
                                    style={{
                                      width: `${(day.revenue / maxDayRevenue) * 100}%`,
                                    }}
                                  >
                                    <span className=" mx-auto text-[10px] bg-red text-white text-right font-medium tabular-nums">
                                      {day.orders > 0 && `${day.orders} ped`}
                                    </span>
                                  </div>
                                )}
                              </div>
                              <span className="text-xs  text-gray-600 w-16 text-right tabular-nums shrink-0">
                                ${Math.round(day.revenue).toLocaleString('es-AR')}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    )}
              </CardContent>
            </Card>

            {/* Status Breakdown */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Package className="w-4 h-4 text-gray-500" />
                  Estados de Pedidos
                </CardTitle>
              </CardHeader>
              <CardContent>
                {sortedStatusBreakdown.length === 0 ? (
                  <EmptyState message="No hay pedidos en este período" />
                ) : (
                  <div className="space-y-5">
                    {sortedStatusBreakdown.map((s) => {
                      const config = statusLabels[s.status] || {
                        label: s.status,
                        color: 'text-gray-600',
                        bg: 'bg-gray-50',
                      };
                      const totalOrders = revenue.totalOrders + revenue.cancelledOrders || 1;
                      const pct = ((s.count / totalOrders) * 100).toFixed(0);

                      return (
                        <div key={s.status}>
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-2">
                              <div className={`w-2 h-2 rounded-full ${config.color.replace('text-', 'bg-')}`} />
                              <span className={`text-sm font-medium ${config.color}`}>
                                {config.label}
                              </span>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-xs text-gray-500 tabular-nums">
                                {s.count} ({pct}%)

                              </span>
                              <span className="text-xs text-gray-700 tabular-nums w-14 text-right">
                                ${Math.round(s.revenue).toLocaleString('es-AR')}
                              </span>
                            </div>
                          </div>
                          <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden ml-4">
                                                       <div
                              className={`h-full rounded-full ${config.bg}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <Separator className="my-4" />

                {/* Pending Revenue */}
                {revenue.pendingRevenue > 0 && (
                  <div className="flex items-center m-5 justify-between p-3 bg-amber-50 rounded-lg">
                    <div className="flex items-center m-2 gap-2">
                      <Clock className="w-4 h-4 text-amber-600" />
                      <span className="text-sm font-medium text-amber-700">Ingresos pendientes</span>
                    </div>
                    <span className="text-sm font-semibold text-amber-700 tabular-nums">
                      ${Math.round(revenue.pendingRevenue).toLocaleString('es-AR')}
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Top Products */}
          <Card className="mb-8">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-gray-500" />
                  Productos Más Vendidos
                </CardTitle>
                <Badge variant="outline" className="font-normal">
                  Top {topProducts.length}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {topProducts.length === 0 ? (
                <EmptyState message="No hay ventas registradas en este período" />
              ) : (
                <div className="space-y-4">
                  {topProducts.map((product, index) => (
                    <div key={product.product_name}>
                      <div className="flex items-center gap-4 mb-2">
                        {/* Rank */}
                        <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-xs font-semibold text-gray-600 shrink-0">
                          {index + 1}
                        </div>

                        {/* Product Info */}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {product.product_name}
                          </p>
                          <div className="flex items-center gap-3 text-xs text-gray-500">
                            <span>{product.total_quantity} vendidos</span>
                            <span>•</span>
                            <span>{product.order_count} pedidos</span>
                          </div>
                        </div>

                        {/* Revenue Bar + Amount */}
                        <div className="flex items-center gap-3 w-40 sm:w-56">
                          <div className="flex-1 h-4 bg-gray-50 rounded-sm overflow-hidden">
                            <div
                              className="h-full bg-blue-500 rounded-sm transition-all duration-500 ease-out"
                              style={{
                                width: `${(product.total_revenue / maxProductRevenue) * 100}%`,
                              }}
                            />
                          </div>
                          <span className="text-sm font-semibold text-gray-700 tabular-nums w-14 text-right shrink-0">
                            ${Math.round(product.total_revenue).toLocaleString('es-AR')}
                          </span>
                        </div>
                      </div>
                      {index < topProducts.length - 1 && (
                        <Separator className="mt-3" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Footer */}
          <footer className="text-center text-sm text-gray-400 pb-8">
            <p>Comparación vs período anterior</p>
            <div className="flex items-center justify-center gap-4 mt-2">
              <ComparisonBadge
                label="Ingresos"
                change={comparisonPrev.revenueChange}
              />
              <ComparisonBadge
                label="Pedidos"
                change={comparisonPrev.ordersChange}
              />
            </div>
          </footer>
        </main>
      </div>
    </>
  );
}

// ---- Sub-components ----

function KPICard({
  title,
  value,
  change,
  subtitle,
  icon: Icon,
  iconColor,
  iconBg,
  loading,
}: {
  title: string;
  value: string;
  change?: number;
  subtitle?: string;
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  iconBg: string;
  loading: boolean;
}) {
  return (
    <Card className="relative overflow-hidden">
      <CardContent className="p-5 px-8">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm text-gray-500">{title}</p>
            {loading ? (
              <Skeleton className="w-24 h-8" />
            ) : (
              <p className="text-2xl font-bold text-gray-900 tabular-nums">{value}</p>
            )}
            {!loading && (change !== undefined || subtitle) && (
              <div className="flex items-center gap-1">
                {change !== undefined && (
                  <>
                    {change >= 0 ? (
                      <ArrowUpRight className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <ArrowDownRight className="w-3.5 h-3.5 text-red-500" />
                    )}
                    <span
                      className={`text-xs font-medium tabular-nums ${
                        change >= 0 ? 'text-emerald-600' : 'text-red-600'
                      }`}
                    >
                      {Math.abs(change).toFixed(1)}%
                    </span>
                  </>
                )}
                {subtitle && (
                  <span className="text-xs text-gray-400 ml-1">{subtitle}</span>
                )}
              </div>
            )}
          </div>
          <div className={`w-10 h-10 rounded-lg ${iconBg} flex items-center justify-center shrink-0`}>
            <Icon className={`w-5 h-5 ${iconColor}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ComparisonBadge({ label, change }: { label: string; change: number }) {
  const isPositive = change >= 0;
  return (
    <div
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
        isPositive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
      }`}
    >
      {isPositive ? (
        <TrendingUp className="w-3.5 h-3.5" />
      ) : (
        <TrendingDown className="w-3.5 h-3.5" />
      )}
      <span>
        {label}: {isPositive ? '+' : ''}
        {change.toFixed(1)}%
      </span>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="text-center py-10 text-gray-400">
      <BarChart3 className="w-10 h-10 mx-auto mb-3 opacity-40" />
      <p className="text-sm">{message}</p>
    </div>
  );
}

// ---- Skeleton ----

function AnalyticsSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Skeleton className="w-32 h-9" />
            <Skeleton className="w-24 h-9" />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Skeleton className="w-40 h-8 mb-2" />
            <Skeleton className="w-56 h-4" />
          </div>
          <Skeleton className="w-64 h-10" />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-5">
                <Skeleton className="w-20 h-4 mb-2" />
                <Skeleton className="w-28 h-8" />
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 mb-8">
          <Card className="xl:col-span-2">
            <CardContent className="p-6 space-y-3">
              {Array.from({ length: 12 }).map((_, i) => (
                <Skeleton key={i} className="w-full h-7" />
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i}>
                  <Skeleton className="w-full h-5 mb-1" />
                  <Skeleton className="w-3/4 h-1.5" />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}