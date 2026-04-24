import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { createOrder, getOrderPublicUrl, type Order } from '@/lib/supabase-api-orders';

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'quantity'>) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  toggleCart: () => void;
  // Nuevas funciones para pedidos
  isCreatingOrder: boolean;
  currentOrder: Order | null;
  createOrderFromCart: (customerData: {
    name: string;
    phone?: string;
    notes?: string;
  }, restaurantId: string) => Promise<{ success: boolean; error?: string }>;
  getOrderShareUrl: () => string | null;
  resetOrder: () => void;
}

const CART_STORAGE_KEY = 'menu_cart_items';

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  
  // Estados para pedidos
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);

  // Cargar del localStorage al iniciar
  useEffect(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch (error) {
      console.error('Error loading cart from localStorage:', error);
    }
    setIsLoaded(true);
  }, []);

  // Guardar en localStorage cuando cambien los items
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
      } catch (error) {
        console.error('Error saving cart to localStorage:', error);
      }
    }
  }, [items, isLoaded]);

  const addItem = useCallback((newItem: Omit<CartItem, 'quantity'>) => {

    setItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item.productId === newItem.productId
      );

      if (existingItem) {
        return currentItems.map((item) =>
          item.productId === newItem.productId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...currentItems, { ...newItem, quantity: 1 }];
    });
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((currentItems) =>
      currentItems.filter((item) => item.productId !== productId)
    );
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }

    setItems((currentItems) =>
      currentItems.map((item) =>
        item.productId === productId ? { ...item, quantity } : item
      )
    );
  }, [removeItem]);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const toggleCart = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  // Crear pedido desde el carrito
  const createOrderFromCart = useCallback(async (
    customerData: { name: string; phone?: string; notes?: string },
    restaurantId: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (items.length === 0) {
      return { success: false, error: 'El carrito está vacío' };
    }

    setIsCreatingOrder(true);

    try {
      const { order, error } = await createOrder({
        restaurant_id: restaurantId,
        customer_name: customerData.name,
        customer_phone: customerData.phone,
        customer_notes: customerData.notes,
        items: items,
      });

      if (error) {
        return { success: false, error: error.message };
      }

      if (order) {
        setCurrentOrder(order);
        // No limpiamos el carrito todavía, solo cuando el usuario confirme el envío
        return { success: true };
      }

      return { success: false, error: 'No se pudo crear el pedido' };
    } catch (err) {
      return { success: false, error: 'Error inesperado al crear el pedido' };
    } finally {
      setIsCreatingOrder(false);
    }
  }, [items]);

  // Obtener URL para compartir el pedido
  const getOrderShareUrl = useCallback((): string | null => {
    if (!currentOrder) return null;
    return getOrderPublicUrl(currentOrder.order_token);
  }, [currentOrder]);

  // Resetear el estado del pedido (después de enviar)
  const resetOrder = useCallback(() => {
    setCurrentOrder(null);
    clearCart();
  }, [clearCart]);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalItems,
        subtotal,
        isOpen,
        setIsOpen,
        toggleCart,
        // Pedidos
        isCreatingOrder,
        currentOrder,
        createOrderFromCart,
        getOrderShareUrl,
        resetOrder,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
