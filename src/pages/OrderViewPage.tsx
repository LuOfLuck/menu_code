import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getOrderByToken, type OrderWithItems } from '@/lib/supabase-api-orders';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, Package, User, Phone, Calendar, Clock, CheckCircle, XCircle, ChefHat, Truck, RotateCcw } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

const statusConfig = {
  pending: {
    label: 'Pendiente',
    color: 'text-amber-600',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
    icon: Clock,
    description: 'El pedido está esperando confirmación',
  },
  confirmed: {
    label: 'Confirmado',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    icon: CheckCircle,
    description: 'El restaurante confirmó tu pedido',
  },
  preparing: {
    label: 'En preparación',
    color: 'text-orange-600',
    bgColor: 'bg-orange-50',
    borderColor: 'border-orange-200',
    icon: ChefHat,
    description: 'Tu pedido está siendo preparado',
  },
  ready: {
    label: 'Listo',
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
    icon: Package,
    description: 'Tu pedido está listo para retirar/enviar',
  },
  delivered: {
    label: 'Entregado',
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    icon: Truck,
    description: 'Pedido entregado',
  },
  cancelled: {
    label: 'Cancelado',
    color: 'text-red-600',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    icon: XCircle,
    description: 'El pedido fue cancelado',
  },
};

export function OrderViewPage() {
  const { token } = useParams<{ token: string }>();
  const [order, setOrder] = useState<OrderWithItems | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (token) {
      loadOrder();
    }
  }, [token]);

  const loadOrder = async () => {
    setLoading(true);
    setError(null);
    
    const { order: orderData, error: orderError } = await getOrderByToken(token!);
    
    if (orderError) {
      setError('No se encontró el pedido. El link puede haber expirado o ser inválido.');
    } else {
      setOrder(orderData);
    }
    
    setLoading(false);
  };

  if (loading) {
    return <OrderSkeleton />;
  }

  if (error || !order) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f5f5] p-4">
        <div className="text-center bg-white rounded-sm p-8 max-w-md border border-[#e0e0e0]">
          <div className="w-16 h-16 bg-[#ff4444] rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-light text-[#1a1a1a] mb-3 tracking-widest uppercase">Pedido no encontrado</h1>
          <p className="text-[#888] mb-6">{error || 'El pedido que buscas no existe.'}</p>
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 text-[#1a1a1a] hover:text-[#555] transition-colors uppercase tracking-wider text-sm"
          >
            <RotateCcw className="w-4 h-4" />
            Volver al inicio
          </Link>
        </div>
      </div>
    );
  }

  const status = statusConfig[order.status];
  const StatusIcon = status.icon;

  return (
    <>
      <Helmet>
        <title>Estado de tu Pedido | Menú Digital</title>
        <meta name="description" content="Consulta el estado de tu pedido en tiempo real." />
        {/* No indexar páginas de pedidos individuales */}
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="min-h-screen bg-[#f5f5f5]" style={{ fontFamily: "'Helvetica Neue', 'Arial', sans-serif" }}>
        {/* Header */}
        <header className="bg-[#1a1a1a] text-white">
          <div className="max-w-2xl mx-auto px-6 py-10">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-px bg-white mb-4" />
              <h1 className="text-3xl md:text-4xl font-light tracking-[0.15em] uppercase">
                Pedido
              </h1>
              <div className="w-16 h-px bg-white mt-4 mb-4" />
              <p className="text-xs tracking-[0.4em] uppercase text-[#888]">
                #{order.order_token}
              </p>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-2xl mx-auto px-6 py-10">
          {/* Status Card */}
          <div className={`mb-8 p-6 rounded-sm border ${status.bgColor} ${status.borderColor}`}>
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-full bg-white flex items-center justify-center ${status.color}`}>
                <StatusIcon className="w-6 h-6" />
              </div>
              <div>
                <p className={`text-lg font-normal uppercase tracking-wide ${status.color}`}>
                  {status.label}
                </p>
                <p className="text-sm text-[#666]">
                  {status.description}
                </p>
              </div>
            </div>
          </div>

          {/* Customer Info */}
          <div className="bg-white rounded-sm border border-[#e0e0e0] p-6 mb-6">
            <h2 className="text-sm font-normal uppercase tracking-[0.2em] text-[#1a1a1a] mb-4 flex items-center gap-2">
              <User className="w-4 h-4" />
              Datos del Cliente
            </h2>
            
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-sm text-[#888] w-24">Nombre:</span>
                <span className="text-sm text-[#1a1a1a] font-normal">{order.customer_name}</span>
              </div>
              
              {order.customer_phone && (
                <div className="flex items-center gap-3">
                  <span className="text-sm text-[#888] w-24">Teléfono:</span>
                  <span className="text-sm text-[#1a1a1a] font-normal flex items-center gap-2">
                    <Phone className="w-3 h-3" />
                    {order.customer_phone}
                  </span>
                </div>
              )}
              
              <div className="flex items-center gap-3">
                <span className="text-sm text-[#888] w-24">Fecha:</span>
                <span className="text-sm text-[#1a1a1a] font-normal flex items-center gap-2">
                  <Calendar className="w-3 h-3" />
                  {new Date(order.created_at).toLocaleDateString('es-AR', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>

            {order.customer_notes && (
              <div className="mt-4 pt-4 border-t border-[#f0f0f0]">
                <span className="text-sm text-[#888] block mb-2">Notas:</span>
                <p className="text-sm text-[#666] bg-[#fafafa] p-3 rounded-sm">
                  {order.customer_notes}
                </p>
              </div>
            )}
          </div>

          {/* Order Items */}
          <div className="bg-white rounded-sm border border-[#e0e0e0] p-6 mb-6">
            <h2 className="text-sm font-normal uppercase tracking-[0.2em] text-[#1a1a1a] mb-4 flex items-center gap-2">
              <Package className="w-4 h-4" />
              Productos
            </h2>

            <div className="divide-y divide-[#f0f0f0]">
              {order.items.map((item, index) => (
                <div key={item.id} className="py-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <span className="w-6 h-6 rounded-full bg-[#1a1a1a] text-white text-xs flex items-center justify-center">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-sm font-normal text-[#1a1a1a] uppercase tracking-wide">
                        {item.product_name}
                      </p>
                      <p className="text-xs text-[#888]">
                        ${item.product_price.toLocaleString('es-AR')} x {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-light text-[#1a1a1a]">
                    ${item.subtotal.toLocaleString('es-AR')}
                  </span>
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="mt-6 pt-4 border-t-2 border-[#1a1a1a]">
              <div className="flex items-center justify-between">
                <span className="text-sm uppercase tracking-widest text-[#888]">Total</span>
                <span className="text-2xl font-light text-[#1a1a1a] tracking-wide">
                  ${order.total_amount.toLocaleString('es-AR')}
                </span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center">
            <p className="text-xs text-[#aaa] uppercase tracking-widest">
              Guarda este link para consultar el estado de tu pedido
            </p>
          </div>
        </main>

        {/* Footer */}
        <footer className="bg-[#1a1a1a] text-white py-8 mt-12">
          <div className="max-w-2xl mx-auto px-6 text-center">
            <div className="flex items-center justify-center gap-4 mb-4">
              <div className="w-16 h-px bg-white" />
              <div className="w-2 h-2 border border-white rotate-45" />
              <div className="w-16 h-px bg-white" />
            </div>
            <p className="text-xs tracking-widest uppercase text-[#888]">
              Pedido realizado con MenuDigital
            </p>
          </div>
        </footer>
      </div>
    </>
  );
}

function OrderSkeleton() {
  return (
    <div className="min-h-screen bg-[#f5f5f5]">
      <header className="bg-[#1a1a1a] px-6 py-10">
        <div className="flex flex-col items-center">
          <Skeleton className="w-16 h-px mb-4 rounded bg-white" />
          <Skeleton className="w-32 h-10 mb-4 rounded bg-[#333]" />
          <Skeleton className="w-16 h-px mb-4 rounded bg-white" />
          <Skeleton className="w-24 h-4 rounded bg-[#333]" />
        </div>
      </header>
      <div className="max-w-2xl mx-auto px-6 py-10">
        <Skeleton className="w-full h-24 mb-6 rounded bg-white" />
        <Skeleton className="w-full h-40 mb-6 rounded bg-white" />
        <Skeleton className="w-full h-64 rounded bg-white" />
      </div>
    </div>
  );
}
