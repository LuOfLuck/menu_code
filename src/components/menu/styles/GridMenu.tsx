import { useState } from 'react';
import { CartButton } from '@/components/menu/CartButton';
import { CartDrawer } from '@/components/menu/CartDrawer';
import { ProductModal } from '@/components/menu/ProductModal';
import { useCart } from '@/contexts/CartContext';
import type { MenuData, Product } from '@/lib/supabase-api';

interface MenuStyleProps {
  menuData: MenuData;
  slug: string;
}

export function GridMenu({ menuData, slug }: MenuStyleProps) {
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
    <div className="min-h-screen bg-[#0f0f0f] text-white" style={{ fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif" }}>
      {/* Header oscuro */}
      <header className="bg-[#0f0f0f] border-b border-white/10">
        <div className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {restaurant.logo_url ? (
              <img src={restaurant.logo_url} alt={restaurant.name} className="w-10 h-10 rounded-lg object-cover" />
            ) : (
              <div className="w-10 h-10 rounded-lg bg-[#e11d48] flex items-center justify-center font-bold text-lg">
                {restaurant.name.charAt(0)}
              </div>
            )}
            <span className="font-bold text-xl tracking-tight">{restaurant.name}</span>
          </div>
          <div className="text-xs text-white/40 uppercase tracking-widest">Menú</div>
        </div>
      </header>

      {/* Categorías scroll horizontal dark */}
      <div className="sticky top-0 z-30 bg-[#0f0f0f]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex gap-1 overflow-x-auto scrollbar-hide py-3">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`whitespace-nowrap px-5 py-2 rounded-full text-sm font-medium transition-all duration-200 flex-shrink-0 ${
                  activeCategory === cat.id
                    ? 'bg-[#e11d48] text-white'
                    : 'text-white/50 hover:text-white hover:bg-white/10'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid de productos */}
      <main className="max-w-6xl mx-auto px-6 py-8 pb-28">
        {categories.map((category) => (
          <div key={category.id} className={category.id === activeCategory ? 'block' : 'hidden'}>
            <h2 className="text-xs uppercase tracking-[0.4em] text-white/40 mb-6">{category.name}</h2>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {category.products.map((product) => {
                const inCart = items.find(i => i.productId === product.id);
                return (
                  <div
                    key={product.id}
                    onClick={() => setSelectedProduct(product)}
                    className="group relative cursor-pointer rounded-xl overflow-hidden bg-[#1a1a1a] hover:ring-2 hover:ring-[#e11d48] transition-all duration-300"
                  >
                    {/* Imagen */}
                    <div className="relative aspect-square overflow-hidden">
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 brightness-90 group-hover:brightness-100"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-5xl bg-[#222]">🍽️</div>
                      )}
                      {/* Overlay con precio */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-3">
                        <p className="text-white font-semibold text-sm line-clamp-1 leading-tight">{product.name}</p>
                        <p className="text-[#e11d48] font-bold text-base mt-0.5">${product.price.toLocaleString('es-AR')}</p>
                      </div>
                    </div>

                    {/* Descripción al hover */}
                    {product.description && (
                      <div className="absolute inset-0 bg-black/90 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-center items-center p-4 text-center">
                        <p className="text-white font-semibold text-sm mb-2">{product.name}</p>
                        <p className="text-white/70 text-xs line-clamp-3 leading-relaxed">{product.description}</p>
                        <p className="text-[#e11d48] font-bold text-lg mt-3">${product.price.toLocaleString('es-AR')}</p>
                      </div>
                    )}

                    {/* Botón agregar */}
                    {restaurant.whatsapp_number && (
                      <button
                        onClick={(e) => handleAdd(e, product)}
                        className={`absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg transition-all duration-200 z-10 ${
                          inCart ? 'bg-green-500 scale-110' : 'bg-[#e11d48] opacity-0 group-hover:opacity-100'
                        }`}
                      >
                        {inCart ? '✓' : '+'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </main>

      <footer className="border-t border-white/10 py-6 text-center text-white/30 text-xs tracking-widest uppercase">
        {restaurant.name}
      </footer>

      <CartButton phoneNumber={restaurant.whatsapp_number} />
      <CartDrawer phoneNumber={restaurant.whatsapp_number} restaurantId={restaurant.id} restaurantSlug={slug} />
      <ProductModal product={selectedProduct} restaurant={restaurant} isOpen={!!selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  );
}
