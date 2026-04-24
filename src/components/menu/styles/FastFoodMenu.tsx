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

export function FastFoodMenu({ menuData, slug }: MenuStyleProps) {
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
    <div className="min-h-screen bg-[#fafaf9]" style={{ fontFamily: "'Nunito', 'Poppins', sans-serif" }}>
      {/* Header minimalista */}
      <header className="bg-white border-b border-[#f0e8e0]">
        <div className="max-w-4xl mx-auto px-6 py-6 flex items-center gap-4">
          {restaurant.logo_url ? (
            <img src={restaurant.logo_url} alt={restaurant.name} className="w-10 h-10 rounded-full object-cover" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-[#ea580c] flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
              {restaurant.name.charAt(0)}
            </div>
          )}
          <div>
            <h1 className="text-xl font-bold text-[#1c1917] leading-tight">{restaurant.name}</h1>
            <p className="text-sm text-[#a8a29e]">Menú</p>
          </div>
        </div>
      </header>

      {/* Categorías — línea limpia */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#f0e8e0]">
        <div className="max-w-4xl mx-auto px-6">
          <div className="flex gap-0 overflow-x-auto scrollbar-hide">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`whitespace-nowrap px-4 py-3.5 m-5 text-sm font-semibold transition-all duration-200 flex-shrink-0 border-b-2 ${
                  activeCategory === cat.id
                    ? 'text-[#ea580c] border-[#ea580c]'
                    : 'text-[#a8a29e] border-transparent hover:text-[#1c1917]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Products */}
      <main className="max-w-4xl mx-auto px-4 py-6 pb-28">
        {categories.map((category) => (
          <div key={category.id} className={category.id === activeCategory ? 'block' : 'hidden'}>
            <h2
              className="text-3xl font-black uppercase mb-6 pt-2"
              style={{
                color: '#f59e0b',
                letterSpacing: '0.5em',
                textShadow: '0 0 20px rgba(245,158,11,.4)',
              }}
            >
              {category.name}
            </h2>
            <div className="space-y-3">
              {category.products.map((product) => {
                const inCart = items.find(i => i.productId === product.id);
                return (
                  <div
                    key={product.id}
                    onClick={() => setSelectedProduct(product)}
                    className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden border-2 border-transparent hover:border-[#ea580c] group"
                  >
                    <div className="flex items-center gap-4 p-4">
                      {product.image_url ? (
                        <div className="flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden shadow-md">
                          <img src={product.image_url} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                        </div>
                      ) : (
                        <div className="flex-shrink-0 w-20 h-20 rounded-xl bg-orange-100 flex items-center justify-center text-3xl">
                          
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-black text-[#1c1917] text-lg leading-tight">{product.name}</h3>
                        {product.description && (
                          <p className="text-sm text-[#78716c] mt-1 line-clamp-1">{product.description}</p>
                        )}
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xl font-black text-[#ea580c]">${product.price.toLocaleString('es-AR')}</span>
                          {restaurant.whatsapp_number && (
                            <button
                              onClick={(e) => handleAdd(e, product)}
                              className={`px-4 py-1.5 rounded-full text-sm font-black transition-all duration-200 hover:scale-85 shadow-md ${
                                inCart ? 'bg-green-500 text-white' : '-[#1c1917]'
                              }`}
                            >
                              {inCart ? `${inCart.quantity} en carrito` : 'Agregar'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </main>

      <footer className="border-t border-[#f0e8e0] py-6 text-center text-[#a8a29e] text-sm bg-white">
        <p>Menu - {restaurant.name} </p>
        
          {restaurant.whatsapp_number && (   
          <p>Tel: - +{restaurant.whatsapp_number} </p> 
          )}
      </footer>

      <CartButton phoneNumber={restaurant.whatsapp_number} />
      <CartDrawer phoneNumber={restaurant.whatsapp_number} restaurantId={restaurant.id} restaurantSlug={slug} />
      <ProductModal product={selectedProduct} restaurant={restaurant} isOpen={!!selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  );
}