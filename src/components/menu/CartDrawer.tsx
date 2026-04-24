import { useState } from 'react';
import { useCart } from '@/contexts/CartContext';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Minus, Plus, Trash2, ShoppingBag, X, Phone, Package, Check, Copy } from 'lucide-react';
import { CustomerInfoModal } from './CustomerInfoModal';
import { cancelOrderByToken } from '@/lib/supabase-api-orders';

interface CartDrawerProps {
  phoneNumber?: string;
  restaurantId?: string;
  restaurantSlug?: string;
}

export function CartDrawer({ phoneNumber, restaurantId }: CartDrawerProps) {
  const {
    items,
    removeItem,
    updateQuantity,
    clearCart,
    subtotal,
    totalItems,
    isOpen,
    setIsOpen,
    isCreatingOrder,
    currentOrder,
    createOrderFromCart,
    getOrderShareUrl,
    resetOrder,
  } = useCart();

  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [_showSuccessModal, setShowSuccessModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const hasWhatsApp = phoneNumber && phoneNumber.length > 0;
  const orderUrl = getOrderShareUrl();

  const handleCreateOrder = async (customerData: { name: string; phone?: string; notes?: string }) => {
    if (!restaurantId) return;

    const result = await createOrderFromCart(customerData, restaurantId);
    
    if (result.success) {
      setShowCustomerModal(false);
      setShowSuccessModal(true);
    }
  };

  const handleSendWhatsApp = () => {
    if (!hasWhatsApp || !orderUrl) return;

    const message = `Hola, quería hacer un pedido:\n${orderUrl}`;
    const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
    
    // Cerrar y limpiar después de enviar
    setShowSuccessModal(false);
    setIsOpen(false);
  };

  const handleCopyLink = async () => {
    if (!orderUrl) return;
    
    try {
      await navigator.clipboard.writeText(orderUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Error copying to clipboard:', err);
    }
  };


  const handleCancelOrder = async () => {
    if (!currentOrder?.order_token) {
      // Si no hay pedido, simplemente resetear
      setIsOpen(false);
      resetOrder();
      return;
    }

    // Confirmar cancelación
    const confirmed = window.confirm(
      '¿Estás seguro de que deseas cancelar este pedido?\n\n' +
      'El pedido quedará marcado como cancelado en el sistema.'
    );

    if (!confirmed) return;

    setIsCancelling(true);

    try {
      const { success, error } = await cancelOrderByToken(currentOrder.order_token);
      
      if (success) {
        // Pedido cancelado exitosamente
        setShowSuccessModal(false);
        setIsOpen(false);
        resetOrder();
      } else {
        console.error('Error al cancelar pedido:', error);
        alert('No se pudo cancelar el pedido. Intenta de nuevo.');
      }
    } catch (err) {
      console.error('Error al cancelar:', err);
      alert('Error al cancelar el pedido');
    } finally {
      setIsCancelling(false);
    }
  };
    const newOrden = async () => {
    if (!currentOrder?.order_token) {
      // Si no hay pedido, simplemente resetear
      setIsOpen(false);
      resetOrder();
      return;
    }

    // Confirmar cancelación
    const confirmed = window.confirm(
      'Deseas generar un nuevo pedido?\n\n'
    );

    if (!confirmed) return;


    setShowSuccessModal(false);
    setIsOpen(false);
    resetOrder();

  };
  return (
    <>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent className="w-full sm:max-w-md p-0 flex flex-col bg-white border-l border-[#e0e0e0]">
          {/* Header */}
          <SheetHeader className="px-6 py-5 border-b border-[#e0e0e0] bg-[#fafafa]">
            <div className="flex items-center justify-between">
              <SheetTitle className="text-lg font-light tracking-[0.2em] uppercase text-[#1a1a1a] flex items-center gap-3">
                <ShoppingBag className="w-5 h-5" />
                Tu Pedido
              </SheetTitle>
              {items.length > 0 && !currentOrder && (
                <button
                  onClick={clearCart}
                  className="m-5 text-xs text-[#888] hover:text-[#1a1a1a] transition-colors uppercase tracking-wider flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  Vaciar
                </button>
              )}
            </div>
          </SheetHeader>

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto">
            {items.length === 0 && !currentOrder ? (
              <div className="flex flex-col items-center justify-center h-full px-6 py-12">
                <div className="w-20 h-20 rounded-full bg-[#f5f5f5] flex items-center justify-center mb-6">
                  <Package className="w-8 h-8 text-[#ccc]" />
                </div>
                <p className="text-[#888] font-light tracking-wider uppercase text-sm mb-2">
                  Tu carrito está vacío
                </p>
                <p className="text-[#aaa] text-xs text-center">
                  Agrega productos para comenzar tu pedido
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#f0f0f0]">
                {items.map((item) => (
                  <div key={item.productId} className={`p-4 transition-colors ${currentOrder ? 'bg-[#fafafa]' : 'hover:bg-[#fafafa]'}`}>
                    <div className="flex gap-4">
                      {/* Imagen */}
                      {item.imageUrl && (
                        <div className="flex-shrink-0">
                          <div className="w-14 h-14 rounded-full overflow-hidden border border-[#e0e0e0]">
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </div>
                      )}

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h4 className="font-normal text-[#1a1a1a] text-sm tracking-wide uppercase truncate">
                            {item.name}
                          </h4>
                          {!currentOrder && (
                            <button
                              onClick={() => removeItem(item.productId)}
                              className="text-[#ccc] hover:text-[#ff4444] transition-colors flex-shrink-0"
                              aria-label="Eliminar producto"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        <div className="flex items-center justify-between">
                          {/* Controles de cantidad */}
                          <div className="flex items-center gap-1">
                            {!currentOrder ? (
                              <>
                                <button
                                  onClick={() =>
                                    updateQuantity(item.productId, item.quantity - 1)
                                  }
                                  className="w-7 h-7 rounded-full border border-[#e0e0e0] flex items-center justify-center text-[#666] hover:bg-[#1a1a1a] hover:text-white hover:border-[#1a1a1a] transition-all"
                                  aria-label="Disminuir cantidad"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="w-8 text-center text-sm font-normal text-[#1a1a1a]">
                                  {item.quantity}
                                </span>
                                <button
                                  onClick={() =>
                                    updateQuantity(item.productId, item.quantity + 1)
                                  }
                                  className="w-7 h-7 rounded-full border border-[#e0e0e0] flex items-center justify-center text-[#666] hover:bg-[#1a1a1a] hover:text-white hover:border-[#1a1a1a] transition-all"
                                  aria-label="Aumentar cantidad"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </>
                            ) : (
                              <span className="text-sm text-[#888]">
                                Cantidad: {item.quantity}
                              </span>
                            )}
                          </div>

                          {/* Precio */}
                          <span className="font-light text-[#1a1a1a] text-sm tracking-wide">
                            ${(item.price * item.quantity).toLocaleString('es-AR')}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer con totales */}
          {items.length > 0 && !currentOrder && (
            <div className="border-t border-[#e0e0e0] bg-[#fafafa] p-6 space-y-4">
              {/* Subtotal */}
              <div className="flex items-center justify-between py-2 border-b border-dashed border-[#e0e0e0]">
                <span className="text-sm text-[#888] uppercase tracking-wider">
                  Subtotal ({totalItems} {totalItems === 1 ? 'item' : 'items'})
                </span>
                <span className="text-lg font-light text-[#1a1a1a] tracking-wide">
                  ${subtotal.toLocaleString('es-AR')}
                </span>
              </div>

              {/* Botón continuar */}
              {hasWhatsApp ? (
                <Button
                  onClick={() => setShowCustomerModal(true)}
                  className="w-full gap-3 text-white py-5 rounded-sm font-normal text-sm uppercase tracking-[0.2em] transition-all duration-300 bg-[#1a1a1a] hover:bg-[#333]"
                >
                  <Phone className="w-4 h-4" />
                  Continuar con el pedido
                </Button>
              ) : (
                <div className="flex items-center justify-center gap-2 text-[#aaa] py-4 border border-dashed border-[#e0e0e0] rounded-sm">
                  <ShoppingBag className="w-4 h-4" />
                  <span className="text-sm tracking-wider uppercase">
                    Solo visualización
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Si ya hay un pedido creado, mostrar opciones */}
          {currentOrder && orderUrl && (
            <div className="border-t border-[#e0e0e0] bg-[#fafafa] p-6 space-y-4">
              <div className="text-center">
                <p className="text-xs text-[#888] uppercase tracking-widest mb-2">
                  Pedido #{currentOrder.order_token}
                </p>
                <p className="text-sm text-[#666] mb-4">
                  Tu pedido está listo para enviar
                </p>
              </div>

              {/* Link del pedido */}
              <div className="bg-white border border-[#e0e0e0] rounded-sm p-3">
                <p className="text-xs text-[#aaa] uppercase tracking-wider mb-2">Link del pedido</p>
                <div className="flex gap-2">
                  <div className="flex-1 bg-[#f5f5f5] px-3 py-2 rounded-sm text-sm text-[#666] truncate">
                    {orderUrl}
                  </div>
                  <button
                    onClick={handleCopyLink}
                    className="px-3 py-2 bg-[#1a1a1a] text-white rounded-sm hover:bg-[#333] transition-colors"
                    title="Copiar link"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Botón WhatsApp */}
              <Button
                onClick={handleSendWhatsApp}
                className="w-full gap-3 text-white py-5 rounded-sm font-normal text-sm uppercase tracking-[0.2em] transition-all duration-300 bg-green-600 hover:bg-green-700"
              >
                <Phone className="w-4 h-4" />
                Enviar por WhatsApp
              </Button>
              <button
                onClick={newOrden}
                disabled={isCancelling}
                className="w-full text-center text-sm text-green-500 hover:text-green-700 transition-colors py-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Nuevo Pedido
              </button>
              <button
                onClick={handleCancelOrder}
                disabled={isCancelling}
                className="w-full text-center text-sm text-red-500 hover:text-red-700 transition-colors py-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isCancelling ? 'Cancelando...' : 'Cancelar pedido'}
              </button>

            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Modal de datos del cliente */}
      <CustomerInfoModal
        isOpen={showCustomerModal}
        onClose={() => setShowCustomerModal(false)}
        onSubmit={handleCreateOrder}
        isLoading={isCreatingOrder}
      />
    </>
  );
}