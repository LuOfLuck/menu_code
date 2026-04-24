import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ShoppingBag, Minus, Plus, Check } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import type { Product, Restaurant } from '@/lib/supabase-api';

interface ProductModalProps {
  product: Product | null;
  restaurant: Restaurant | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ProductModal({ product, restaurant, isOpen, onClose }: ProductModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [showAddedFeedback, setShowAddedFeedback] = useState(false);
  const { addItem, items } = useCart();

  if (!product || !restaurant) return null;

  const imageUrl = product.image_url;
  const hasWhatsApp = restaurant.whatsapp_number?.length > 0;
  
  // Verificar si el producto ya está en el carrito
  const cartItem = items.find(item => item.productId === product.id);
  
  const handleAddToCart = (status=1) => {
    console.log(status)
    let i;
    for(i=0;i<quantity;i++){
        console.log("cargamos: ", quantity, "datos")
        addItem({
          productId: product.id,
          name: product.name,
          price: product.price,
          imageUrl: product.image_url || undefined,
        });
    }


    // Mostrar feedback y resetear cantidad
    setShowAddedFeedback(true);
    setTimeout(() => {
      setShowAddedFeedback(false);
      setQuantity(1);
      onClose();
    }, 1200);
  };

  const incrementQuantity = () => setQuantity(prev => prev + 1);
  const decrementQuantity = () => setQuantity(prev => Math.max(1, prev - 1));

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden border border-[#e0e0e0] rounded-sm bg-white">
        {/* Imagen del producto (si existe) */}
        {imageUrl && (
          <div className="relative w-full h-48">
            <img
              src={imageUrl}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {/* Overlay sutil */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
          </div>
        )}

        {/* Contenido */}
        <div className="p-2">
          {/* Título */}
          <DialogHeader className="mb-4">
            <DialogTitle className="text-xl font-normal text-[#1a1a1a] tracking-wide uppercase text-center">
              {product.name}
            </DialogTitle>
          </DialogHeader>
          
          {/* Decoración */}
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-8 h-px bg-[#1a1a1a]" />
            <div className="w-1.5 h-1.5 bg-[#1a1a1a] rounded-full" />
            <div className="w-8 h-px bg-[#1a1a1a]" />
          </div>
          
          {product.description && (
            <p className="text-[#888] text-center mb-6 leading-relaxed">
              {product.description}
            </p>
          )}

          {/* Precio */}
          <div className="text-center mb-6">
            <span className="text-xs text-[#aaa] uppercase tracking-widest">Precio unitario</span>
            <div className="text-3xl font-light text-[#1a1a1a] mt-1 tracking-wide">
              ${product.price.toLocaleString('es-AR')}
            </div>
          </div>

          {/* Selector de cantidad */}
          {hasWhatsApp && (
            <div className="flex flex-col items-center mb-6">
              <span className="text-xs text-[#aaa] uppercase tracking-widest mb-3">Cantidad</span>
              <div className="flex items-center gap-3">
                <button
                  onClick={decrementQuantity}
                  disabled={quantity <= 1}
                  className="w-10 h-10 rounded-full border border-[#e0e0e0] flex items-center justify-center text-[#666] hover:bg-[#1a1a1a] hover:text-white hover:border-[#1a1a1a] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  aria-label="Disminuir cantidad"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center text-xl font-light text-[#1a1a1a]">
                  {quantity}
                </span>
                <button
                  onClick={incrementQuantity}
                  className="w-10 h-10 rounded-full border border-[#e0e0e0] flex items-center justify-center text-[#666] hover:bg-[#1a1a1a] hover:text-white hover:border-[#1a1a1a] transition-all"
                  aria-label="Aumentar cantidad"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              
              {/* Precio total calculado */}
              <div className="mt-3 text-sm text-[#888]">
                Total: <span className="font-normal text-[#1a1a1a]">${(product.price * quantity).toLocaleString('es-AR')}</span>
              </div>
            </div>
          )}

          {/* Botón de acción */}
          {hasWhatsApp ? (
            <Button
              onClick={() => handleAddToCart(2)}
              disabled={showAddedFeedback}
              className={`
                w-full gap-3 py-5 rounded-sm font-normal text-sm uppercase tracking-[0.2em] transition-all duration-300
                ${showAddedFeedback
                  ? 'bg-green-500 hover:bg-green-500'
                  : 'bg-[#1a1a1a] hover:bg-[#333]'
                }
                text-white
              `}
            >
              {showAddedFeedback ? (
                <>
                  <Check className="w-4 h-4" />
                  Agregado al carrito
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  {cartItem 
                    ? `Agregar más (${cartItem.quantity} en carrito)` 
                    : 'Agregar al carrito'
                  }
                </>
              )}
            </Button>
          ) : (
            <div className="flex items-center justify-center gap-2 text-[#aaa] py-4 border border-dashed border-[#e0e0e0] rounded-sm">
              <ShoppingBag className="w-4 h-4" />
              <span className="text-sm tracking-wider uppercase">Solo visualización</span>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
