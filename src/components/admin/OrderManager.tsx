import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  ShoppingCart, 
  Eye, 
  Search, 
  Filter, 
  Clock, 
  User, 
  Phone, 
  FileText,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  ExternalLink,
  Copy,
  CheckCircle2,
  XCircle,
  ChefHat,
  Package,
  Truck,
  Trash2,
  AlertTriangle
} from 'lucide-react';
import { 
  getRestaurantOrders, 
  getOrderByToken, 
  updateOrderStatus, 
  markOrderAsViewed,
  cancelAndDeleteOrder,
  type Order, 
  type OrderWithItems,
  type OrderItem 
} from '@/lib/supabase-api-orders';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface OrderManagerProps {
  restaurantId: string;
}

const statusConfig = {
  pending: { 
    label: 'Pendiente', 
    color: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    icon: Clock,
    description: 'Esperando confirmación'
  },
  confirmed: { 
    label: 'Confirmado', 
    color: 'bg-blue-100 text-blue-800 border-blue-300',
    icon: CheckCircle2,
    description: 'Pedido confirmado'
  },
  preparing: { 
    label: 'Preparando', 
    color: 'bg-orange-100 text-orange-800 border-orange-300',
    icon: ChefHat,
    description: 'En preparación'
  },
  ready: { 
    label: 'Listo', 
    color: 'bg-green-100 text-green-800 border-green-300',
    icon: Package,
    description: 'Listo para retirar/enviar'
  },
  delivered: { 
    label: 'Entregado', 
    color: 'bg-gray-100 text-gray-800 border-gray-300',
    icon: Truck,
    description: 'Pedido entregado'
  },
  cancelled: { 
    label: 'Cancelado', 
    color: 'bg-red-100 text-red-800 border-red-300',
    icon: XCircle,
    description: 'Pedido cancelado por el cliente'
  },
};

export function OrderManager({ restaurantId }: OrderManagerProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<OrderWithItems | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);

  const loadOrders = async () => {
    setLoading(true);
    const { orders: data, error } = await getRestaurantOrders(restaurantId);
    if (data && !error) {
      setOrders(data);
      setFilteredOrders(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadOrders();
    // Actualizar cada 30 segundos
    const interval = setInterval(loadOrders, 1200000);
    return () => clearInterval(interval);
  }, [restaurantId]);

  useEffect(() => {
    let filtered = orders;

    // Filtrar por estado
    if (statusFilter !== 'all') {
      filtered = filtered.filter(order => order.status === statusFilter);
    }

    // Filtrar por búsqueda
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(order => 
        order.order_token.toLowerCase().includes(term) ||
        order.customer_name.toLowerCase().includes(term) ||
        (order.customer_phone && order.customer_phone.includes(term))
      );
    }

    setFilteredOrders(filtered);
  }, [orders, statusFilter, searchTerm]);

  const handleViewOrderDetails = async (order: Order) => {
    const { order: orderWithItems } = await getOrderByToken(order.order_token);
    if (orderWithItems) {
      setSelectedOrder(orderWithItems);
      // Marcar como visto si está pendiente
      if (!order.viewed_by_restaurant && order.status === 'pending') {
        await markOrderAsViewed(order.id);
        loadOrders(); // Recargar para actualizar el estado
      }
    }
  };

  const handleStatusChange = async (orderId: string, newStatus: Order['status']) => {
    // Si el estado es cancelado, mostrar confirmación y eliminar
    if (newStatus === 'cancelled') {
      const confirmed = window.confirm(
        '¿Estás seguro de que deseas CANCELAR y ELIMINAR este pedido?\n\n' +
        'Esta acción no se puede deshacer y el pedido se eliminará permanentemente de la base de datos.'
      );
      
      if (!confirmed) return;

      setUpdatingStatus(orderId);
      const { success } = await cancelAndDeleteOrder(orderId);
      
      if (success) {
        // Eliminar el pedido de la lista local
        setOrders(prev => prev.filter(o => o.id !== orderId));
        setFilteredOrders(prev => prev.filter(o => o.id !== orderId));
        
        // Cerrar el modal si está abierto
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder(null);
        }
        
        // Cerrar la expansión si está expandido
        if (expandedOrder === orderId) {
          setExpandedOrder(null);
        }
      } else {
        alert('Error al cancelar y eliminar el pedido. Intenta de nuevo.');
      }
      
      setUpdatingStatus(null);
      return;
    }

    // Para otros estados, solo actualizar el estado normalmente
    setUpdatingStatus(orderId);
    const { success } = await updateOrderStatus(orderId, newStatus);
    
    if (success) {
      await loadOrders();
      // Si hay un pedido seleccionado, actualizarlo también
      if (selectedOrder && selectedOrder.id === orderId) {
        const { order: updatedOrder } = await getOrderByToken(selectedOrder.order_token);
        if (updatedOrder) {
          setSelectedOrder(updatedOrder);
        }
      }
    }
    
    setUpdatingStatus(null);
  };

  const toggleExpandOrder = (orderId: string) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  const copyOrderToken = (token: string) => {
    navigator.clipboard.writeText(token);
  };

  const getOrderPublicUrl = (token: string) => {
    return `${window.location.origin}/#/pedido/${token}`;
  };

  const getStatusBadge = (status: Order['status']) => {
    const config = statusConfig[status];
    const Icon = config.icon;
    return (
      <Badge variant="outline" className={`${config.color} flex items-center gap-1`}>
        <Icon className="w-3 h-3" />
        {config.label}
      </Badge>
    );
  };

  const getPendingOrdersCount = () => {
    return orders.filter(o => o.status === 'pending' && !o.viewed_by_restaurant).length;
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-8">
          <div className="flex items-center justify-center">
            <RefreshCw className="w-6 h-6 animate-spin text-gray-400" />
            <span className="ml-2 text-gray-500">Cargando pedidos...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Pedidos</p>
                <p className="text-2xl font-bold">{orders.length}</p>
              </div>
              <ShoppingCart className="w-8 h-8 text-gray-400" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pendientes</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {orders.filter(o => o.status === 'pending').length}
                </p>
              </div>
              <Clock className="w-8 h-8 text-yellow-400" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">En Preparación</p>
                <p className="text-2xl font-bold text-orange-600">
                  {orders.filter(o => o.status === 'preparing').length}
                </p>
              </div>
              <ChefHat className="w-8 h-8 text-orange-400" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Nuevos</p>
                <p className="text-2xl font-bold text-red-600">
                  {getPendingOrdersCount()}
                </p>
              </div>
              <div className="relative">
                <Eye className="w-8 h-8 text-red-400" />
                {getPendingOrdersCount() > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-white text-xs flex items-center justify-center">
                    {getPendingOrdersCount()}
                  </span>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Cancelados</p>
                <p className="text-2xl font-bold text-gray-500">
                  {orders.filter(o => o.status === 'cancelled').length}
                </p>
              </div>
              <XCircle className="w-8 h-8 text-gray-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Buscar por token, cliente o teléfono..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filtrar por estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los estados</SelectItem>
                  <SelectItem value="pending">Pendiente</SelectItem>
                  <SelectItem value="confirmed">Confirmado</SelectItem>
                  <SelectItem value="preparing">Preparando</SelectItem>
                  <SelectItem value="ready">Listo</SelectItem>
                  <SelectItem value="delivered">Entregado</SelectItem>
                  <SelectItem value="cancelled">Cancelado</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" onClick={loadOrders}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Actualizar
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Orders List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5" />
            Pedidos
            {filteredOrders.length > 0 && (
              <span className="text-sm font-normal text-gray-500">
                ({filteredOrders.length})
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredOrders.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <ShoppingCart className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-medium">No hay pedidos</p>
              <p className="text-sm">
                {searchTerm || statusFilter !== 'all' 
                  ? 'Intenta con otros filtros de búsqueda' 
                  : 'Los pedidos aparecerán aquí cuando los clientes realicen compras'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredOrders.map((order) => (
                <div
                  key={order.id}
                  className={`border rounded-lg overflow-hidden transition-all ${
                    !order.viewed_by_restaurant && order.status === 'pending'
                      ? 'border-red-300 bg-red-50'
                      : 'border-gray-200'
                  }`}
                >
                  {/* Order Header */}
                  <div 
                    className="p-4 cursor-pointer hover:bg-gray-50"
                    onClick={() => toggleExpandOrder(order.id)}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleExpandOrder(order.id);
                          }}
                          className="p-1 hover:bg-gray-200 rounded"
                        >
                          {expandedOrder === order.id ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                        
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-medium text-sm">
                              #{order.order_token}
                            </span>
                            {!order.viewed_by_restaurant && order.status === 'pending' && (
                              <Badge className="bg-red-500 text-white text-xs">NUEVO</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <Clock className="w-3 h-3" />
                            {format(new Date(order.created_at), 'dd/MM/yyyy HH:mm', { locale: es })}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="font-bold text-lg">
                            ${order.total_amount.toLocaleString('es-AR')}
                          </p>
                          <p className="text-sm text-gray-500">
                            {order.customer_name}
                          </p>
                        </div>
                        
                        {getStatusBadge(order.status)}
                      </div>
                    </div>
                  </div>

                  {/* Expanded Order Details */}
                  {expandedOrder === order.id && (
                    <div className="border-t bg-gray-50 p-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        {/* Customer Info */}
                        <div className="space-y-2">
                          <h4 className="font-medium text-sm text-gray-700">Información del Cliente</h4>
                          <div className="bg-white p-3 rounded border space-y-2">
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4 text-gray-400" />
                              <span>{order.customer_name}</span>
                            </div>
                            {order.customer_phone && (
                              <div className="flex items-center gap-2">
                                <Phone className="w-4 h-4 text-gray-400" />
                                <a 
                                  href={`https://wa.me/${order.customer_phone}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-600 hover:underline"
                                >
                                  {order.customer_phone}
                                </a>
                              </div>
                            )}
                            {order.customer_notes && (
                              <div className="flex items-start gap-2">
                                <FileText className="w-4 h-4 text-gray-400 mt-0.5" />
                                <span className="text-sm text-gray-600">{order.customer_notes}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Order Actions */}
                        <div className="space-y-2">
                          <h4 className="font-medium text-sm text-gray-700">Acciones</h4>
                          <div className="bg-white p-3 rounded border space-y-2">
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                className="flex-1"
                                onClick={() => handleViewOrderDetails(order)}
                              >
                                <Eye className="w-4 h-4 mr-1" />
                                Ver Detalles
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => copyOrderToken(order.order_token)}
                              >
                                <Copy className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => window.open(getOrderPublicUrl(order.order_token), '_blank')}
                              >
                                <ExternalLink className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Status Update */}
                      <div className="space-y-2">
                        <h4 className="font-medium text-sm text-gray-700">Cambiar Estado</h4>
                        <div className="flex flex-wrap gap-2">
                         {(Object.keys(statusConfig).filter(s => s !== 'cancelled') as Order['status'][]).map((status) => {
  // 1. Extrae el componente dinámico a una variable con inicial mayúscula
  const StatusIcon = statusConfig[status].icon;

  return (
    <Button
      key={status}
      variant={order.status === status ? 'default' : 'outline'}
      size="sm"
      disabled={updatingStatus === order.id || order.status === status}
      onClick={() => handleStatusChange(order.id, status)}
      className={order.status === status ? statusConfig[status].color : ''}
    >
      {updatingStatus === order.id ? (
        <RefreshCw className="w-3 h-3 animate-spin mr-1" />
      ) : (
        // 2. Usa la variable extraída
        StatusIcon && <StatusIcon className="w-3 h-3 mr-1" />
      )}
      {statusConfig[status].label}
    </Button>
  );
})}
                          {/* Botón de Cancelar con estilo destacado */}
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={updatingStatus === order.id}
                            onClick={() => handleStatusChange(order.id, 'cancelled')}
                            className="border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700"
                          >
                            {updatingStatus === order.id ? (
                              <RefreshCw className="w-3 h-3 animate-spin mr-1" />
                            ) : (
                              <Trash2 className="w-3 h-3 mr-1" />
                            )}
                            Cancelar y Eliminar
                          </Button>
                        </div>
                        <p className="text-xs text-red-500 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          Cancelar eliminará permanentemente el pedido de la base de datos
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Order Details Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>Detalles del Pedido #{selectedOrder?.order_token}</span>
              {selectedOrder && getStatusBadge(selectedOrder.status)}
            </DialogTitle>
          </DialogHeader>
          
          {selectedOrder && (
            <div className="space-y-6 mt-4">
              {/* Customer Info */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-3">Información del Cliente</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Nombre</p>
                    <p className="font-medium">{selectedOrder.customer_name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Teléfono</p>
                    <p className="font-medium">
                      {selectedOrder.customer_phone || 'No proporcionado'}
                    </p>
                  </div>
                  {selectedOrder.customer_notes && (
                    <div className="col-span-2">
                      <p className="text-sm text-gray-500">Notas</p>
                      <p className="font-medium">{selectedOrder.customer_notes}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Order Items */}
              <div>
                <h4 className="font-medium mb-3">Productos</h4>
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Producto</th>
                        <th className="px-4 py-2 text-center text-sm font-medium text-gray-700">Cant.</th>
                        <th className="px-4 py-2 text-right text-sm font-medium text-gray-700">Precio</th>
                        <th className="px-4 py-2 text-right text-sm font-medium text-gray-700">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {selectedOrder.items.map((item: OrderItem) => (
                        <tr key={item.id}>
                          <td className="px-4 py-3">{item.product_name}</td>
                          <td className="px-4 py-3 text-center">{item.quantity}</td>
                          <td className="px-4 py-3 text-right">
                            ${item.product_price.toLocaleString('es-AR')}
                          </td>
                          <td className="px-4 py-3 text-right font-medium">
                            ${item.subtotal.toLocaleString('es-AR')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-50">
                      <tr>
                        <td colSpan={3} className="px-4 py-3 text-right font-medium">Total:</td>
                        <td className="px-4 py-3 text-right font-bold text-lg">
                          ${selectedOrder.total_amount.toLocaleString('es-AR')}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* Order Timeline */}
              <div>
                <h4 className="font-medium mb-3">Línea de Tiempo</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">Creado:</span>
                    <span>{format(new Date(selectedOrder.created_at), 'dd/MM/yyyy HH:mm', { locale: es })}</span>
                  </div>
                  {selectedOrder.viewed_at && (
                    <div className="flex items-center gap-2">
                      <Eye className="w-4 h-4 text-blue-400" />
                      <span className="text-gray-600">Visto:</span>
                      <span>{format(new Date(selectedOrder.viewed_at), 'dd/MM/yyyy HH:mm', { locale: es })}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">Última actualización:</span>
                    <span>{format(new Date(selectedOrder.updated_at), 'dd/MM/yyyy HH:mm', { locale: es })}</span>
                  </div>
                </div>
              </div>

              {/* Status Update */}
              <div>
                <h4 className="font-medium mb-3">Actualizar Estado</h4>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(statusConfig).filter(s => s !== 'cancelled') as Order['status'][]).map((status) => (
                    <Button
                      key={status}
                      variant={selectedOrder.status === status ? 'default' : 'outline'}
                      size="sm"
                      disabled={updatingStatus === selectedOrder.id || selectedOrder.status === status}
                      onClick={() => handleStatusChange(selectedOrder.id, status)}
                      className={selectedOrder.status === status ? statusConfig[status].color : ''}
                    >
                      {statusConfig[status].label}
                    </Button>
                  ))}
                </div>
                
                {/* Botón de Cancelar separado y destacado */}
                <div className="mt-3 pt-3 border-t">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={updatingStatus === selectedOrder.id}
                    onClick={() => handleStatusChange(selectedOrder.id, 'cancelled')}
                    className="border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700 w-full"
                  >
                    {updatingStatus === selectedOrder.id ? (
                      <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                    ) : (
                      <Trash2 className="w-4 h-4 mr-2" />
                    )}
                    Cancelar y Eliminar Pedido
                  </Button>
                  <p className="text-xs text-red-500 flex items-center justify-center gap-1 mt-2">
                    <AlertTriangle className="w-3 h-3" />
                    Esta acción eliminará permanentemente el pedido de la base de datos
                  </p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}