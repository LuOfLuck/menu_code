import { useState } from 'react';
import { ShoppingCart, Star } from 'lucide-react';
import { CategoryTabs } from '@/components/menu/CategoryTabs';
import { CartButton } from '@/components/menu/CartButton';
import { CartDrawer } from '@/components/menu/CartDrawer';
import { ProductModal } from '@/components/menu/ProductModal';
import { useCart } from '@/contexts/CartContext';
import type { MenuData, Product } from '@/lib/supabase-api';

interface MenuStyleProps {
  menuData: MenuData;
  slug: string;
}

export function ModernMenu({ menuData, slug }: MenuStyleProps) {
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
    <div className="min-h-screen" style={{ fontFamily: "'Inter', 'Segoe UI', sans-serif", background: 'linear-gradient(135deg, #f0f4ff 0%, #faf5ff 100%)' }}>
      {/* Header */}
      <header style={{ background: 'linear-gradient(135deg, #2563eb, #7c3aed)' }} className="text-white shadow-xl">
        <div className="max-w-5xl mx-auto px-6 py-8">
          <div className="flex items-center gap-4">
            {restaurant.logo_url ? (
              <img src={restaurant.logo_url} alt={restaurant.name} className="w-14 h-14 rounded-2xl object-cover shadow-lg" />
            ) : (
              <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-2xl font-bold shadow-lg">
                {restaurant.name.charAt(0)}
              </div>
            )}
            <div>
              <h1 className="text-3xl font-bold tracking-tight">{restaurant.name}</h1>
              <div className="flex items-center gap-1 mt-1 text-yellow-300">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-current" />)}
                <span className="text-white/70 text-sm ml-1">Menú digital</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Category Tabs */}
      <div className="sticky top-0 z-30 bg-white shadow-md">
        <div className="max-w-5xl mx-auto px-6 py-3">
          <CategoryTabs
            categories={categories}
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
            primaryColor="#2563eb"
          />
        </div>
      </div>

      {/* Products */}
      <main className="max-w-5xl mx-auto px-6 py-8 pb-28">
        {categories.map((category) => (
          <div key={category.id} className={category.id === activeCategory ? 'block' : 'hidden'}>
            <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-3">
              <span className="w-1 h-7 rounded-full" style={{ background: 'linear-gradient(to bottom, #2563eb, #7c3aed)' }} />
              {category.name}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {category.products.map((product) => {
                const inCart = items.find(i => i.productId === product.id);
                return (
                  <div
                    key={product.id}
                    onClick={() => setSelectedProduct(product)}
                    className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden group hover:-translate-y-1"
                  >
                    {product.image_url ? (
                      <div className="relative h-44 overflow-hidden">
                        <img src={product.image_url} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                      </div>
                    ) : (
                      <div className="h-20 flex items-center justify-center text-4xl" style={{ background: 'linear-gradient(135deg, #e0e7ff, #ede9fe)' }}>
                        🍽️
                      </div>
                    )}
                    <div className="p-4">
                      <h3 className="font-semibold text-slate-800 text-base mb-1 line-clamp-1">{product.name}</h3>
                      {product.description && (
                        <p className="text-sm text-slate-500 line-clamp-2 mb-3">{product.description}</p>
                      )}
                      <div className="flex items-center justify-between mt-auto">
                        <span className="text-xl font-bold text-blue-600">${product.price.toLocaleString('es-AR')}</span>
                        {restaurant.whatsapp_number && (
                          <button
                            onClick={(e) => handleAdd(e, product)}
                            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-white transition-all duration-200 hover:scale-105 shadow-md"
                            style={{ background: inCart ? '#16a34a' : 'linear-gradient(135deg, #2563eb, #7c3aed)' }}
                          >
                            <ShoppingCart className="w-3.5 h-3.5" />
                            {inCart ? `+1 (${inCart.quantity})` : 'Agregar'}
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

      <footer className="py-8 text-center text-slate-500 text-sm border-t bg-white">
        <p>{restaurant.name} · Menú digital</p>
      </footer>

      <CartButton phoneNumber={restaurant.whatsapp_number} />
      <CartDrawer phoneNumber={restaurant.whatsapp_number} restaurantId={restaurant.id} restaurantSlug={slug} />
      <ProductModal product={selectedProduct} restaurant={restaurant} isOpen={!!selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  );
}
