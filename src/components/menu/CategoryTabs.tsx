import { useRef, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Category } from '@/lib/supabase-api';

interface CategoryTabsProps {
  categories: Category[];
  activeCategory: string | null;
  onSelectCategory: (categoryId: string) => void;
  primaryColor: string;
}

export function CategoryTabs({ categories, activeCategory, onSelectCategory }: CategoryTabsProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    checkScroll();
    const el = scrollRef.current;
    if (el) {
      el.addEventListener('scroll', checkScroll);
      return () => el.removeEventListener('scroll', checkScroll);
    }
  }, []);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 200;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  if (categories.length === 0) return null;

  return (
    <div className="relative">
      {/* Botón izquierdo */}
      {canScrollLeft && (
        <button
          onClick={() => scroll('left')}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 bg-[#1a1a1a] rounded-full flex items-center justify-center transition-all duration-200 hover:bg-[#333]"
        >
          <ChevronLeft className="w-4 h-4 text-white" />
        </button>
      )}

      {/* Tabs minimalistas */}
 <div
  ref={scrollRef}
  // Cambiamos justify-center por justify-start
  // Añadimos px-4 para que los elementos no toquen los bordes de la pantalla al scrollear
  className="flex gap-8 overflow-x-auto scrollbar-hide py-1 px-4 justify-start items-center"
  style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
>
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => onSelectCategory(category.id)}
            className={`
              whitespace-nowrap pb-2 text-sm font-light transition-all duration-300
              tracking-[0.2em] uppercase border-b-2
              ${activeCategory === category.id 
                ? 'text-[#1a1a1a] border-[#1a1a1a]' 
                : 'text-[#888] border-transparent hover:text-[#1a1a1a] hover:border-[#ccc]'
              }
            `}
          >
            {category.name}
          </button>
        ))}
      </div>

      {/* Botón derecho */}
      {canScrollRight && (
        <button
          onClick={() => scroll('right')}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 bg-[#1a1a1a] rounded-full flex items-center justify-center transition-all duration-200 hover:bg-[#333]"
        >
          <ChevronRight className="w-4 h-4 text-white" />
        </button>
      )}
    </div>
  );
}
