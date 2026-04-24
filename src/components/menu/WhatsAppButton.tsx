import { Phone } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';

interface WhatsAppButtonProps {
  phoneNumber: string;
  message?: string;
}

export function WhatsAppButton({ phoneNumber, message = 'Hola, quiero hacer un pedido' }: WhatsAppButtonProps) {
  const { items, subtotal } = useCart();
  
  const handleClick = () => {
    // Si hay items en el carrito, enviar el pedido completo
    if (items.length > 0) {
      const orderLines = items.map(
        (item) => `- ${item.name} x ${item.quantity}`
      );
      const fullMessage = `Hola queria hacer un encargo de:\n${orderLines.join('\n')}\n\nTotal: $${subtotal.toLocaleString('es-AR')}`;
      const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(fullMessage)}`;
      window.open(url, '_blank');
    } else {
      // Si no hay items, mensaje simple
      const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
      window.open(url, '_blank');
    }
  };

  if (phoneNumber?.length <= 0) return null;

  return (
    <button
      onClick={handleClick}
      className="
        fixed bottom-6 right-6 z-50
        flex items-center gap-3 
        bg-[#1a1a1a] hover:bg-[#333] text-white 
        px-5 py-4 rounded-full shadow-xl
        transition-all duration-300 hover:scale-105
      "
      aria-label="Contactar por WhatsApp"
    >
      <Phone className="w-5 h-5" />
      <span className="font-normal text-sm uppercase tracking-[0.15em] hidden sm:inline">
        {items.length > 0 ? 'Enviar pedido' : 'Hacer pedido'}
      </span>
    </button>
  );
}
