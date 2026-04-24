import { supabase } from '@/lib/supabase';

export interface AnalyticsPeriod {
  start: Date;
  end: Date;
  label: string;
}

export interface RevenueData {
  totalRevenue: number;
  totalOrders: number;
  avgTicket: number;
  completedOrders: number;
  cancelledOrders: number;
  pendingRevenue: number; // revenue in non-cancelled, non-delivered orders
}

export interface RevenueByHour {
  hour: number;
  label: string;
  revenue: number;
  orders: number;
}

export interface RevenueByDay {
  date: string;
  label: string;
  revenue: number;
  orders: number;
}

export interface TopProduct {
  product_name: string;
  total_quantity: number;
  total_revenue: number;
  order_count: number;
}

export interface TopCategory {
  category_name: string;
  total_revenue: number;
  total_quantity: number;
}

export interface AnalyticsDashboard {
  revenue: RevenueData;
  revenueByHour: RevenueByHour[];
  revenueByDay: RevenueByDay[];
  topProducts: TopProduct[];
  statusBreakdown: { status: string; count: number; revenue: number }[];
  comparisonPrev: {
    revenueChange: number; // percentage
    ordersChange: number;
  };
}

export const getPeriodDates = (period: 'today' | '7days' | '30days' | 'month'): AnalyticsPeriod => {
  const now = new Date();
  const start = new Date();

  switch (period) {
    case 'today':
      start.setHours(0, 0, 0, 0);
      return { start, end: now, label: 'Hoy' };
    case '7days':
      start.setDate(now.getDate() - 7);
      start.setHours(0, 0, 0, 0);
      return { start, end: now, label: 'Últimos 7 días' };
    case '30days':
      start.setDate(now.getDate() - 30);
      start.setHours(0, 0, 0, 0);
      return { start, end: now, label: 'Últimos 30 días' };
    case 'month':
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
      return { start, end: now, label: 'Este mes' };
  }
};

export const getAnalyticsDashboard = async (
  restaurantId: string,
  period: 'today' | '7days' | '30days' | 'month'
): Promise<AnalyticsDashboard> => {
  const { start, end } = getPeriodDates(period);

  // Previous period for comparison
  const periodMs = end.getTime() - start.getTime();
  const prevEnd = new Date(start.getTime());
  const prevStart = new Date(start.getTime() - periodMs);

  // Fetch current period orders
  const { data: orders, error } = await supabase
    .from('orders')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .gte('created_at', start.toISOString())
    .lte('created_at', end.toISOString())
    .order('created_at', { ascending: true });

  if (error) throw error;

  // Fetch previous period orders for comparison
  const { data: prevOrders } = await supabase
    .from('orders')
    .select('total_amount, status')
    .eq('restaurant_id', restaurantId)
    .gte('created_at', prevStart.toISOString())
    .lte('created_at', prevEnd.toISOString());

  // Fetch order items for current period
  const orderIds = (orders || []).map(o => o.id);
  let orderItems: any[] = [];

  if (orderIds.length > 0) {
    const { data: items } = await supabase
      .from('order_items')
      .select('*')
      .in('order_id', orderIds);
    orderItems = items || [];
  }

  // ---- Revenue metrics ----
  const nonCancelled = (orders || []).filter(o => o.status !== 'cancelled');
  const delivered = (orders || []).filter(o => o.status === 'delivered');
  const cancelled = (orders || []).filter(o => o.status === 'cancelled');
  const active = (orders || []).filter(
    o => !['cancelled', 'delivered'].includes(o.status)
  );

  const totalRevenue = nonCancelled.reduce((s, o) => s + Number(o.total_amount), 0);
  const totalOrders = nonCancelled.length;
  const avgTicket = totalOrders > 0 ? totalRevenue / totalOrders : 0;
  const pendingRevenue = active.reduce((s, o) => s + Number(o.total_amount), 0);

  const revenue: RevenueData = {
    totalRevenue,
    totalOrders,
    avgTicket,
    completedOrders: delivered.length,
    cancelledOrders: cancelled.length,
    pendingRevenue,
  };

  // ---- Comparison ----
  const prevNonCancelled = (prevOrders || []).filter(o => o.status !== 'cancelled');
  const prevRevenue = prevNonCancelled.reduce((s, o) => s + Number(o.total_amount), 0);
  const prevTotal = prevNonCancelled.length;

  const revenueChange = prevRevenue > 0
    ? ((totalRevenue - prevRevenue) / prevRevenue) * 100
    : totalRevenue > 0 ? 100 : 0;
  const ordersChange = prevTotal > 0
    ? ((totalOrders - prevTotal) / prevTotal) * 100
    : totalOrders > 0 ? 100 : 0;

  // ---- Revenue by hour (for today / short periods) ----
  const revenueByHour: RevenueByHour[] = Array.from({ length: 24 }, (_, h) => ({
    hour: h,
    label: `${h.toString().padStart(2, '0')}:00`,
    revenue: 0,
    orders: 0,
  }));

  nonCancelled.forEach(order => {
    const h = new Date(order.created_at).getHours();
    revenueByHour[h].revenue += Number(order.total_amount);
    revenueByHour[h].orders += 1;
  });

  // ---- Revenue by day ----
  const dayMap = new Map<string, { revenue: number; orders: number }>();
  nonCancelled.forEach(order => {
    const d = order.created_at.slice(0, 10);
    if (!dayMap.has(d)) dayMap.set(d, { revenue: 0, orders: 0 });
    const entry = dayMap.get(d)!;
    entry.revenue += Number(order.total_amount);
    entry.orders += 1;
  });

  const revenueByDay: RevenueByDay[] = Array.from(dayMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, data]) => {
      const d = new Date(date + 'T12:00:00');
      return {
        date,
        label: d.toLocaleDateString('es-AR', { day: '2-digit', month: 'short' }),
        ...data,
      };
    });

  // ---- Top products ----
  const productMap = new Map<string, TopProduct>();
  orderItems.forEach(item => {
    const key = item.product_name;
    if (!productMap.has(key)) {
      productMap.set(key, {
        product_name: key,
        total_quantity: 0,
        total_revenue: 0,
        order_count: 0,
      });
    }
    const p = productMap.get(key)!;
    p.total_quantity += item.quantity;
    p.total_revenue += Number(item.subtotal);
    p.order_count += 1;
  });

  const topProducts = Array.from(productMap.values())
    .sort((a, b) => b.total_revenue - a.total_revenue)
    .slice(0, 8);

  // ---- Status breakdown ----
  const statusMap = new Map<string, { count: number; revenue: number }>();
  (orders || []).forEach(o => {
    if (!statusMap.has(o.status)) statusMap.set(o.status, { count: 0, revenue: 0 });
    const s = statusMap.get(o.status)!;
    s.count += 1;
    s.revenue += Number(o.total_amount);
  });

  const statusBreakdown = Array.from(statusMap.entries()).map(([status, data]) => ({
    status,
    ...data,
  }));

  return {
    revenue,
    revenueByHour,
    revenueByDay,
    topProducts,
    statusBreakdown,
    comparisonPrev: { revenueChange, ordersChange },
  };
};
