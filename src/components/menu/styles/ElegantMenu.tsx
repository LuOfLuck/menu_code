import { useState } from 'react';
import { Phone } from 'lucide-react';
import { CategoryTabs } from '@/components/menu/CategoryTabs';
import { CartButton } from '@/components/menu/CartButton';
import { CartDrawer } from '@/components/menu/CartDrawer';
import { ProductModal } from '@/components/menu/ProductModal';
import type { MenuData, Product } from '@/lib/supabase-api';
import { useCart } from '@/contexts/CartContext';

interface MenuStyleProps {
  menuData: MenuData;
  slug: string;
}

export function ElegantMenu({ menuData, slug }: MenuStyleProps) {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activeCategory, setActiveCategory] = useState<string | null>(
    menuData.categories[0]?.id ?? null
  );
  const { addItem, items } = useCart();
  const { restaurant, categories } = menuData;

  const handleAdd = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    addItem({ productId: product.id, name: product.name, price: product.price, imageUrl: product.image_url || undefined });
  };

  return (
    <div className="min-h-screen bg-[#f5f5f5]" style={{ fontFamily: "'Helvetica Neue', Arial, sans-serif" }}>
      <header className="bg-[#1a1a1a] text-white">
        <div className="max-w-4xl mx-auto px-6 py-10">
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-px bg-white mb-4" />
            <h1 className="text-4xl md:text-6xl font-light tracking-[0.15em] uppercase">Menu</h1>
            {restaurant.logo_url && (
              <img src={restaurant.logo_url} alt={restaurant.name} className="w-15 h-15 rounded-full object-cover mt-3" />
            )}
            <div className="w-16 h-px bg-white mt-4 mb-4" />
            <p className="text-xs tracking-[0.4em] uppercase text-[#888] mb-2">{restaurant.name}</p>
          </div>
        </div>
      </header>

      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#e0e0e0] shadow-sm">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <CategoryTabs
            categories={categories}
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
            primaryColor={restaurant.primary_color}
          />
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-6 py-10 pb-28">
        {categories.map((category) => (
          <div
            key={category.id}
            className={category.id === activeCategory ? 'block animate-in fade-in duration-500' : 'hidden'}
          >
            <div className="text-center mb-10">
              <h2 className="text-xl font-light tracking-[0.3em] text-[#1a1a1a] uppercase mb-3">
                {category.name}
              </h2>
              <div className="flex items-center justify-center gap-4">
                <div className="w-12 h-px bg-[#1a1a1a]" />
                <div className="w-1.5 h-1.5 bg-[#1a1a1a] rounded-full" />
                <div className="w-12 h-px bg-[#1a1a1a]" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
              {category.products.map((product) => {
                const inCart = items.find(i => i.productId === product.id);
                return (
                  <div
                    key={product.id}
                    onClick={() => setSelectedProduct(product)}
                    className="group cursor-pointer py-4 border-b border-[#e0e0e0] last:border-b-0 hover:bg-white/50 transition-colors duration-300"
                  >
                    <div className="flex items-start gap-4">
                      {product.image_url && (
                        <div className="flex-shrink-0 w-16 h-16 rounded-full overflow-hidden border border-[#e0e0e0]">
                          <img
                            src={product.image_url}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-normal text-[#1a1a1a] text-base tracking-wide uppercase mb-1 flex-1 min-w-0">
                            {product.name}
                          </h3>
                          <span className="font-light text-[#1a1a1a] text-base tracking-wide whitespace-nowrap flex-shrink-0">
                            ${product.price.toLocaleString('es-AR')}
                          </span>
                        </div>
                        {product.description && (
                          <p className="text-sm text-[#888] leading-relaxed line-clamp-2">
                            {product.description}
                          </p>
                        )}
                        {restaurant.whatsapp_number && (
                          <button
                            onClick={(e) => handleAdd(e, product)}
                            className={`mt-3 px-4 py-1.5 rounded-full text-sm font-semibold transition-all duration-200 border ${
                              inCart
                                ? 'bg-[#1a1a1a] text-white border-[#1a1a1a]'
                                : 'bg-transparent text-[#1a1a1a] border-[#ccc] hover:border-[#1a1a1a]'
                            }`}
                          >
                            {inCart ? `${inCart.quantity} en carrito` : 'Agregar'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </main>

      <footer className="bg-[#1a1a1a] text-white py-8">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="w-16 h-px bg-white" />
            <div className="w-2 h-2 border border-white rotate-45" />
            <div className="w-16 h-px bg-white" />
          </div>
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8 text-sm">
            <span className="tracking-widest uppercase text-[#888]">{restaurant.name}</span>
            {restaurant.whatsapp_number && (
              <div className="flex items-center gap-2 text-[#888]">
                <Phone className="w-4 h-4" />
                <span>+{restaurant.whatsapp_number}</span>
              </div>
            )}
          </div>
        </div>
      </footer>

      <CartButton phoneNumber={restaurant.whatsapp_number} />
      <CartDrawer phoneNumber={restaurant.whatsapp_number} restaurantId={restaurant.id} restaurantSlug={slug} />
      <ProductModal product={selectedProduct} restaurant={restaurant} isOpen={!!selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  );
}