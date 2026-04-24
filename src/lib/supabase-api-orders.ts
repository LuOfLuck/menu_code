import { supabase } from '@/lib/supabase';
import type { CartItem } from '@/contexts/CartContext';

export interface CreateOrderData {
  restaurant_id: string;
  customer_name: string;
  customer_phone?: string;
  customer_notes?: string;
  items: CartItem[];
}

export interface Order {
  id: string;
  order_token: string;
  restaurant_id: string;
  customer_name: string;
  customer_phone: string | null;
  customer_notes: string | null;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  total_amount: number;
  viewed_by_restaurant: boolean;
  viewed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  product_price: number;
  quantity: number;
  subtotal: number;
  created_at: string;
}

export interface OrderWithItems extends Order {
  items: OrderItem[];
}

/**
 * Crea un nuevo pedido en la base de datos usando RPC
 * Esto asegura que el total se calcule correctamente
 */
export async function createOrder(data: CreateOrderData): Promise<{ order: Order | null; error: Error | null }> {
  try {
    // Preparar los items como JSONB
    const itemsJson = data.items.map(item => ({
      productId: item.productId,
      name: item.name,
      price: item.price,
      quantity: item.quantity
    }));

    // Usar la función RPC para crear el pedido completo
    const { data: result, error: rpcError } = await supabase
      .rpc('create_order_with_items', {
        p_restaurant_id: data.restaurant_id,
        p_customer_name: data.customer_name,
        p_customer_phone: data.customer_phone || null,
        p_customer_notes: data.customer_notes || null,
        p_items: itemsJson
      });

    if (rpcError) {
      console.error('RPC Error:', rpcError);
      throw rpcError;
    }

    if (!result || result.length === 0) {
      throw new Error('No se pudo crear el pedido');
    }

    const orderData = result[0];

    // Construir el objeto Order
    const order: Order = {
      id: orderData.order_id,
      order_token: orderData.order_token,
      restaurant_id: data.restaurant_id,
      customer_name: data.customer_name,
      customer_phone: data.customer_phone || null,
      customer_notes: data.customer_notes || null,
      status: 'pending',
      total_amount: orderData.total_amount,
      viewed_by_restaurant: false,
      viewed_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    return { order, error: null };
  } catch (error) {
    console.error('Error creating order:', error);
    return { order: null, error: error as Error };
  }
}

/**
 * Método alternativo: Crear pedido paso a paso (si RPC no funciona)
 */
export async function createOrderManual(data: CreateOrderData): Promise<{ order: Order | null; error: Error | null }> {
  try {
    // 1. Crear el pedido principal
    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .insert({
        restaurant_id: data.restaurant_id,
        customer_name: data.customer_name,
        customer_phone: data.customer_phone || null,
        customer_notes: data.customer_notes || null,
        status: 'pending',
        total_amount: 0, // Se actualizará después
      })
      .select()
      .single();

    if (orderError) throw orderError;
    if (!orderData) throw new Error('No se pudo crear el pedido');

    // 2. Crear los items del pedido
    const orderItems = data.items.map(item => ({
      order_id: orderData.id,
      product_id: item.productId,
      product_name: item.name,
      product_price: item.price,
      quantity: item.quantity,
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems);

    if (itemsError) throw itemsError;

    // 3. Calcular y actualizar el total manualmente
    const total = data.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    const { error: updateError } = await supabase
      .from('orders')
      .update({ total_amount: total })
      .eq('id', orderData.id);

    if (updateError) throw updateError;

    // 4. Retornar el pedido con el total actualizado
    return { 
      order: { 
        ...orderData, 
        total_amount: total 
      } as Order, 
      error: null 
    };
  } catch (error) {
    console.error('Error creating order:', error);
    return { order: null, error: error as Error };
  }
}

/**
 * Obtiene un pedido por su token (público)
 */
export async function getOrderByToken(token: string): Promise<{ order: OrderWithItems | null; error: Error | null }> {
  try {
    // Obtener el pedido
    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('order_token', token)
      .single();

    if (orderError) throw orderError;
    if (!orderData) return { order: null, error: new Error('Pedido no encontrado') };

    // Obtener los items
    const { data: itemsData, error: itemsError } = await supabase
      .from('order_items')
      .select('*')
      .eq('order_id', orderData.id)
      .order('created_at', { ascending: true });

    if (itemsError) throw itemsError;

    return { 
      order: { ...orderData, items: itemsData || [] } as OrderWithItems, 
      error: null 
    };
  } catch (error) {
    console.error('Error fetching order:', error);
    return { order: null, error: error as Error };
  }
}

/**
 * Obtiene todos los pedidos de un restaurante (solo autenticado)
 */
export async function getRestaurantOrders(restaurantId: string): Promise<{ orders: Order[] | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return { orders: data as Order[], error: null };
  } catch (error) {
    console.error('Error fetching restaurant orders:', error);
    return { orders: null, error: error as Error };
  }
}

/**
 * Actualiza el estado de un pedido
 */
export async function updateOrderStatus(
  orderId: string, 
  status: Order['status']
): Promise<{ success: boolean; error: Error | null }> {
  try {
    const updateData: { status: Order['status']; viewed_by_restaurant?: boolean; viewed_at?: string } = { status };
    
    // Si el estado cambia de pending, marcar como visto
    if (status !== 'pending') {
      updateData.viewed_by_restaurant = true;
      updateData.viewed_at = new Date().toISOString();
    }

    const { error } = await supabase
      .from('orders')
      .update(updateData)
      .eq('id', orderId);

    if (error) throw error;

    return { success: true, error: null };
  } catch (error) {
    console.error('Error updating order status:', error);
    return { success: false, error: error as Error };
  }
}

/**
 * Marca un pedido como visto por el restaurante
 */
export async function markOrderAsViewed(orderId: string): Promise<{ success: boolean; error: Error | null }> {
  try {
    const { error } = await supabase
      .from('orders')
      .update({
        viewed_by_restaurant: true,
        viewed_at: new Date().toISOString(),
      })
      .eq('id', orderId);

    if (error) throw error;

    return { success: true, error: null };
  } catch (error) {
    console.error('Error marking order as viewed:', error);
    return { success: false, error: error as Error };
  }
}

/**
 * Elimina un pedido y todos sus items de la base de datos
 * Usar con precaución - esta acción no se puede deshacer
 */
export async function deleteOrder(orderId: string): Promise<{ success: boolean; error: Error | null }> {
  try {
    // Los items se eliminarán automáticamente por ON DELETE CASCADE
    const { error } = await supabase
      .from('orders')
      .delete()
      .eq('id', orderId);

    if (error) throw error;

    return { success: true, error: null };
  } catch (error) {
    console.error('Error deleting order:', error);
    return { success: false, error: error as Error };
  }
}

/**
 * Cancela y elimina un pedido de la base de datos
 * Esta función combina la cancelación con la eliminación
 */
export async function cancelAndDeleteOrder(orderId: string): Promise<{ success: boolean; error: Error | null }> {
  try {
    const { error: updateError } = await supabase
      .from('orders')
      .update({
        status: 'cancelled',
        viewed_by_restaurant: true,
        viewed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', orderId);
     
    if (updateError) throw updateError;

   const { error: deleteError } = await supabase
      .from('orders')
      .delete()
      .eq('id', orderId);
    if (deleteError) throw deleteError;
   
    return { success: true, error: null };
  } catch (error) {
    console.error('Error cancelling and deleting order:', error);
    return { success: false, error: error as Error };
  }
}
/**
 * Cancela un pedido desde el lado del cliente
 * El pedido queda en estado 'cancelled' pero no se elimina de la BD
 */
export async function cancelOrderByToken(orderToken: string): Promise<{ success: boolean; error: Error | null }> {
  try {
    // Primero obtener el pedido para verificar que existe
    const { data: orderData, error: fetchError } = await supabase
      .from('orders')
      .select('id, status')
      .eq('order_token', orderToken)
      .single();

    if (fetchError) throw fetchError;
    if (!orderData) throw new Error('Pedido no encontrado');

    // Solo se puede cancelar si está pendiente o confirmado
    if (orderData.status === 'preparing' || orderData.status === 'ready' || orderData.status === 'delivered') {
      throw new Error('No se puede cancelar un pedido que ya está en preparación o fue entregado');
    }

    // Actualizar el estado a cancelado
    const { error } = await supabase
      .from('orders')
      .update({
        status: 'cancelled',
        updated_at: new Date().toISOString(),
      })
      .eq('id', orderData.id);

    if (error) throw error;

    return { success: true, error: null };
  } catch (error) {
    console.error('Error cancelling order:', error);
    return { success: false, error: error as Error };
  }
}

/**
 * Genera el link público del pedido
 */
export function getOrderPublicUrl(orderToken: string, baseUrl: string = window.location.origin): string {
  return `${baseUrl}/#pedido/${orderToken}`;
}