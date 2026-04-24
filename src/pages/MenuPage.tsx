import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getMenuBySlug } from '@/lib/supabase-api';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle } from 'lucide-react';
import type { MenuData } from '@/lib/supabase-api';
import type { MenuStyle } from '@/components/menu/styles/menuStyles';
import { ElegantMenu } from '@/components/menu/styles/ElegantMenu';
import { ModernMenu } from '@/components/menu/styles/ModernMenu';
import { FastFoodMenu } from '@/components/menu/styles/FastFoodMenu';
import { ClassicMenu } from '@/components/menu/styles/ClassicMenu';
import { GridMenu } from '@/components/menu/styles/GridMenu';
import { Helmet } from 'react-helmet-async';

function renderMenu(style: MenuStyle, menuData: MenuData, slug: string) {
  switch (style) {
    case 'modern':    return <ModernMenu menuData={menuData} slug={slug} />;
    case 'fastfood':  return <FastFoodMenu menuData={menuData} slug={slug} />;
    case 'classic':   return <ClassicMenu menuData={menuData} slug={slug} />;
    case 'grid':      return <GridMenu menuData={menuData} slug={slug} />;
    case 'elegant':
    default:          return <ElegantMenu menuData={menuData} slug={slug} />;
  }
}

export function MenuPage() {
  const { slug } = useParams<{ slug: string }>();
  const [menuData, setMenuData] = useState<MenuData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (slug) loadMenu();
  }, [slug]);

  const loadMenu = async () => {
    if (!slug) return;
    setLoading(true);
    const data = await getMenuBySlug(slug);
    setMenuData(data);
    setLoading(false);
  };

  if (loading) {
    return (
      <>
        <Helmet><title>Cargando menú... | Menú Digital</title><meta name="robots" content="noindex" /></Helmet>
        <MenuSkeleton />
      </>
    );
  }

  if (!menuData) {
    return (
      <>
        <Helmet><title>Menú no encontrado | Menú Digital</title><meta name="robots" content="noindex" /></Helmet>
        <div className="min-h-screen flex items-center justify-center bg-[#f5f5f5] p-4">
          <div className="text-center bg-white rounded-sm p-8 max-w-md border border-[#e0e0e0]">
            <div className="w-16 h-16 bg-[#1a1a1a] rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-light text-[#1a1a1a] mb-3 tracking-widest uppercase">No encontrado</h1>
            <p className="text-[#888]">El menú que buscas no existe o no está disponible.</p>
          </div>
        </div>
      </>
    );
  }

  const { restaurant } = menuData;
  const style: MenuStyle = (restaurant.menu_style as MenuStyle) || 'elegant';
  const pageTitle = `${restaurant.name} | Menú Digital`;
  const pageDescription = `Explora el menú de ${restaurant.name}. Productos frescos, precios actualizados y pedido fácil.`;

  return (
    <>
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:url" content={`https://menu.luofluck.com/#/menu/${slug}`} />
      </Helmet>
      {renderMenu(style, menuData, slug!)}
    </>
  );
}

function MenuSkeleton() {
  return (
    <div className="min-h-screen bg-[#f5f5f5]">
      <header className="bg-[#1a1a1a] px-6 py-10">
        <div className="flex flex-col items-center gap-4">
          <Skeleton className="w-16 h-px rounded bg-white" />
          <Skeleton className="w-40 h-12 rounded bg-[#333]" />
          <Skeleton className="w-16 h-px rounded bg-white" />
          <Skeleton className="w-32 h-4 rounded bg-[#333]" />
        </div>
      </header>
      <div className="bg-white border-b border-[#e0e0e0] px-6 py-4">
        <Skeleton className="w-full h-10 rounded bg-[#f0f0f0]" />
      </div>
      <div className="max-w-4xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="w-full h-20 rounded bg-white" />)}
        </div>
      </div>
    </div>
  );
}
