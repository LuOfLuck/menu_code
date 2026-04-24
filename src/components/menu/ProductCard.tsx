import { useCart } from '@/contexts/CartContext';
import type { Product, Restaurant } from '@/lib/supabase-api';
import { Plus, Eye, Check } from 'lucide-react';
import { useState } from 'react';

interface ProductCardProps {
  product: Product;
  restaurant: Restaurant;
  onClick: () => void;
}

export function ProductCard({ product, restaurant, onClick }: ProductCardProps) {
  const { addItem, items } = useCart();
  const [showAddedFeedback, setShowAddedFeedback] = useState(false);
  
  const hasWhatsApp = restaurant.whatsapp_number?.length > 0;
  const hasImage = !!product.image_url;
  
  // Verificar si el producto ya está en el carrito
  const cartItem = items.find(item => item.productId === product.id);
  const isInCart = !!cartItem;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.image_url || undefined,
    });

    // Mostrar feedback visual
    setShowAddedFeedback(true);
    setTimeout(() => setShowAddedFeedback(false), 1500);
  };

  return (
    <div 
      onClick={onClick}
      className="group cursor-pointer py-4 border-b border-[#e0e0e0] last:border-b-0 hover:bg-white/50 transition-colors duration-300"
    >
      <div className="flex items-start gap-4">
        {/* Imagen redonda (si existe) */}
        {hasImage && (
          <div className="flex-shrink-0">
            <div className="w-16 h-16 rounded-full overflow-hidden border border-[#e0e0e0]">
              <img
                src={product.image_url}
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
            </div>
          </div>
        )}

        {/* Info del producto */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              {/* Nombre */}
              <h3 className="font-normal text-[#1a1a1a] text-base tracking-wide uppercase mb-1 group-hover:text-[#555] transition-colors">
                {product.name}
              </h3>
              
              {/* Descripción */}
              {product.description && (
                <p className="text-sm text-[#888] leading-relaxed line-clamp-2">
                  {product.description}
                </p>
              )}
            </div>
            
            {/* Precio */}
            <span className="font-light text-[#1a1a1a] text-base tracking-wide whitespace-nowrap">
              ${product.price.toLocaleString('es-AR')}
            </span>
          </div>
          
          {/* Indicador de acción */}
          <div className="flex items-center gap-3 mt-2">
            {hasWhatsApp && (
              <button
                onClick={handleAddToCart}
                className={`
                  flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs uppercase tracking-wider
                  transition-all duration-300
                  ${showAddedFeedback
                    ? 'bg-green-500 text-white'
                    : isInCart
                    ? 'bg-[#1a1a1a] text-white hover:bg-[#333]'
                    : 'bg-[#f5f5f5] text-[#666] hover:bg-[#1a1a1a] hover:text-white'
                  }
                `}
              >
                {showAddedFeedback ? (
                  <>
                    <Check className="w-3 h-3" />
                    <span>Agregado</span>
                  </>
                ) : isInCart ? (
                  <>
                    <Plus className="w-3 h-3" />
                    <span>Agregar más ({cartItem.quantity})</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3 h-3" />
                    <span>Agregar</span>
                  </>
                )}
              </button>
            )}
            
            <div className="flex items-center gap-1 text-xs text-[#aaa] opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <Eye className="w-3 h-3" />
              <span className="tracking-wider uppercase">Ver</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
