import { useState } from 'react';
import { Phone } from 'lucide-react';
import { CartButton } from '@/components/menu/CartButton';
import { CartDrawer } from '@/components/menu/CartDrawer';
import { ProductModal } from '@/components/menu/ProductModal';
import type { MenuData, Product } from '@/lib/supabase-api';

interface MenuStyleProps {
  menuData: MenuData;
  slug: string;
}

export function ClassicMenu({ menuData, slug }: MenuStyleProps) {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const { restaurant, categories } = menuData;

  return (
    <div
      className="min-h-screen"
      style={{
        fontFamily: "'Playfair Display', 'Georgia', serif",
        background: '#fdf8f0',
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%238b5e3c' fill-opacity='0.04'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
      }}
    >
      {/* Header tipo carta impresa */}
      <header className="border-b-2 border-[#8b5e3c]" style={{ background: 'linear-gradient(to bottom, #fdf8f0, #f5ead8)' }}>
        <div className="max-w-3xl mx-auto px-8 py-10 text-center">
          {/* Ornamento superior */}
          <div className="flex items-center justify-center gap-4 mb-4 text-[#8b5e3c]">
            <span className="text-2xl">❧</span>
            <div className="h-px flex-1 max-w-16 bg-[#8b5e3c]/40" />
            <span className="text-2xl">❧</span>
          </div>

          <p className="text-xs uppercase tracking-[0.5em] text-[#8b5e3c] mb-3">— Carta —</p>
          <h1 className="text-5xl md:text-6xl font-bold text-[#3d2b1a] leading-tight" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
            {restaurant.name}
          </h1>
          <p className="text-[#8b5e3c] mt-3 text-sm tracking-widest uppercase">Est. 2024</p>

          {/* Ornamento inferior */}
          <div className="flex items-center justify-center gap-4 mt-4 text-[#8b5e3c]">
            <div className="h-px flex-1 max-w-24 bg-[#8b5e3c]/40" />
            <span className="text-lg">✦</span>
            <div className="h-px flex-1 max-w-24 bg-[#8b5e3c]/40" />
          </div>
        </div>
      </header>

      {/* Category navigation */}
      <div className="sticky top-0 z-30 border-b border-[#8b5e3c]/30" style={{ background: 'rgba(253,248,240,0.97)', backdropFilter: 'blur(8px)' }}>
        <div className="max-w-3xl mx-auto px-8">
          <div className="flex gap-0 overflow-x-auto scrollbar-hide">
            {categories.map((cat) => (
              <a
                key={cat.id}
                href={`#cat-${cat.id}`}
                className="whitespace-nowrap px-5 py-4 text-sm font-semibold tracking-widest uppercase transition-all duration-200 border-b-2 hover:text-[#5c3d1e]"
                style={{
                  color: '#8b5e3c',
                  borderColor: 'transparent',
                  fontFamily: "'Playfair Display', Georgia, serif",
                }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = '#8b5e3c')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'transparent')}
              >
                {cat.name}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Menu content */}
      <main className="max-w-3xl mx-auto px-8 py-10 pb-28">
        {categories.map((category, catIdx) => (
          <section key={category.id} id={`cat-${category.id}`} className={catIdx > 0 ? 'mt-14' : ''}>
            {/* Category header */}
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-[#3d2b1a]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                {category.name}
              </h2>
              <div className="flex items-center justify-center gap-3 mt-2">
                <div className="h-px flex-1 max-w-20 bg-[#8b5e3c]/30" />
                <span className="text-[#8b5e3c] text-sm">✦</span>
                <div className="h-px flex-1 max-w-20 bg-[#8b5e3c]/30" />
              </div>
            </div>

            {/* Products como entradas de carta */}
            <div className="space-y-0">
              {category.products.map((product, idx) => (
                <div
                  key={product.id}
                  onClick={() => setSelectedProduct(product)}
                  className="cursor-pointer group"
                >
                  <div className={`flex items-start gap-4 py-5 ${idx < category.products.length - 1 ? 'border-b border-dashed border-[#8b5e3c]/25' : ''}`}>
                    {product.image_url && (
                      <div className="flex-shrink-0 w-14 h-14 rounded overflow-hidden border border-[#8b5e3c]/20">
                        <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-2">
                        <h3 className="font-bold text-[#3d2b1a] text-lg group-hover:text-[#5c3d1e] transition-colors" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                          {product.name}
                        </h3>
                        <div className="flex-1 border-b border-dotted border-[#8b5e3c]/30 mb-1" />
                        <span className="font-bold text-[#5c3d1e] text-lg whitespace-nowrap" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                          ${product.price.toLocaleString('es-AR')}
                        </span>
                      </div>
                      {product.description && (
                        <p className="text-sm text-[#8b5e3c] mt-1 italic leading-relaxed">{product.description}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </main>

      {/* Footer carta */}
      <footer className="border-t-2 border-[#8b5e3c]/30 py-10" style={{ background: '#f5ead8' }}>
        <div className="max-w-3xl mx-auto px-8 text-center">
          <div className="flex items-center justify-center gap-4 mb-4 text-[#8b5e3c]">
            <span className="text-xl">❧</span>
            <div className="h-px w-16 bg-[#8b5e3c]/40" />
            <span className="text-xl">❧</span>
          </div>
          <p className="font-bold text-[#3d2b1a] text-lg" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>{restaurant.name}</p>
          {restaurant.whatsapp_number && (
            <div className="flex items-center justify-center gap-2 mt-2 text-[#8b5e3c] text-sm">
              <Phone className="w-3.5 h-3.5" />
              <span>+{restaurant.whatsapp_number}</span>
            </div>
          )}
        </div>
      </footer>

      <CartButton phoneNumber={restaurant.whatsapp_number} />
      <CartDrawer phoneNumber={restaurant.whatsapp_number} restaurantId={restaurant.id} restaurantSlug={slug} />
      <ProductModal product={selectedProduct} restaurant={restaurant} isOpen={!!selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  );
}
