import { useCart } from '@/contexts/CartContext';
import { ShoppingBag } from 'lucide-react';

interface CartButtonProps {
  phoneNumber?: string;
}

export function CartButton({ phoneNumber }: CartButtonProps) {
  const { totalItems, subtotal, toggleCart } = useCart();
  const hasItems = totalItems > 0;
  const hasWhatsApp = phoneNumber && phoneNumber.length > 0;

  // Si no hay número de WhatsApp, no mostramos el botón de carrito
  if (!hasWhatsApp) return null;

  return (
    <button
      onClick={toggleCart}
      className={`
        fixed bottom-6 left-6 z-50
        flex items-center gap-3 
        px-5 py-4 rounded-full shadow-xl
        transition-all duration-300 hover:scale-105
        ${hasItems 
          ? 'bg-[#1a1a1a] hover:bg-[#333] text-white' 
          : 'bg-white hover:bg-[#f5f5f5] text-[#1a1a1a] border border-[#e0e0e0]'
        }
      `}
      aria-label="Ver carrito"
    >
      <div className="relative">
        <ShoppingBag className="w-5 h-5" />
        {hasItems && (
          <span className="absolute -top-2 -right-2 w-5 h-5 bg-[#ff4444] text-white text-[10px] font-medium rounded-full flex items-center justify-center">
            {totalItems > 9 ? '9+' : totalItems}
          </span>
        )}
      </div>
      
      <span className="font-normal text-sm uppercase tracking-[0.15em] hidden sm:inline">
        {hasItems ? `$${subtotal.toLocaleString('es-AR')}` : 'Carrito'}
      </span>
    </button>
  );
}
