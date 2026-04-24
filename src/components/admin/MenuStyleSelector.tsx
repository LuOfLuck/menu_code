import { useState, type ReactElement } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Palette, Check, Loader2 } from 'lucide-react';
import { updateRestaurant } from '@/lib/supabase-api';
import { MENU_STYLES, type MenuStyle } from '@/components/menu/styles/menuStyles';
import type { Restaurant } from '@/lib/supabase-api';

interface MenuStyleSelectorProps {
  restaurant: Restaurant;
  onUpdate: () => void;
}

// Preview miniaturas de cada estilo
const StylePreview = ({ styleId, isActive }: { styleId: MenuStyle; isActive: boolean }) => {
  const previews: Record<MenuStyle, ReactElement> = {
    elegant: (
      <div className="w-full h-full bg-[#f5f5f5] flex flex-col overflow-hidden">
        <div className="bg-[#1a1a1a] h-8 flex items-center justify-center">
          <div className="w-12 h-0.5 bg-white/60" />
        </div>
        <div className="flex-1 p-2 space-y-1.5">
          {[70, 55, 80].map((w, i) => (
            <div key={i} className="flex items-center justify-between border-b border-[#ddd] pb-1">
              <div className="h-1.5 rounded bg-[#333]" style={{ width: `${w}%` }} />
              <div className="h-1.5 w-8 rounded bg-[#999]" />
            </div>
          ))}
        </div>
      </div>
    ),
    
    modern: (
      <div className="w-full h-full flex flex-col overflow-hidden" style={{ background: 'linear-gradient(135deg, #f0f4ff, #faf5ff)' }}>
        <div className="h-8 flex items-center px-2" style={{ background: 'linear-gradient(135deg, #2563eb, #7c3aed)' }}>
          <div className="w-10 h-1.5 rounded bg-white/60" />
        </div>
        <div className="flex-1 p-2 grid grid-cols-2 gap-1">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-lg shadow-sm p-1.5">
              <div className="h-5 rounded bg-blue-100 mb-1" />
              <div className="h-1 rounded bg-gray-200 mb-0.5 w-3/4" />
              <div className="h-1.5 rounded bg-blue-500 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    ),
    
    fastfood: (
      <div className="w-full h-full bg-[#fff7ed] flex flex-col overflow-hidden">
        <div className="bg-[#ea580c] h-8 flex items-center justify-center gap-1">
          <div className="w-8 h-1.5 rounded-full bg-[#facc15]" />
          <div className="w-5 h-1.5 rounded-full bg-white/40" />
        </div>
        <div className="flex-1 p-2 space-y-1.5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm flex items-center gap-1.5 p-1.5 border-2 border-transparent">
              <div className="w-5 h-5 rounded-lg bg-orange-100 flex-shrink-0" />
              <div className="flex-1 space-y-0.5">
                <div className="h-1.5 rounded bg-[#1c1917] w-3/4" />
                <div className="h-1 rounded bg-[#ea580c] w-1/2" />
              </div>
              <div className="h-3 w-8 rounded-full bg-[#facc15]" />
            </div>
          ))}
        </div>
      </div>
    ),
    classic: (
      <div className="w-full h-full flex flex-col overflow-hidden" style={{ background: '#fdf8f0' }}>
        <div className="border-b border-[#8b5e3c]/40 h-10 flex flex-col items-center justify-center py-1">
          <div className="text-[6px] text-[#8b5e3c] tracking-widest">❧ CARTA ❧</div>
          <div className="h-2 w-16 rounded" style={{ background: '#3d2b1a', opacity: 0.8 }} />
        </div>
        <div className="flex-1 px-2 py-2 space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="border-b border-dashed border-[#8b5e3c]/20 pb-2">
              <div className="flex items-baseline gap-1">
                <div className="h-1.5 rounded flex-1 bg-[#3d2b1a]/70" />
                <div className="flex-1 border-b border-dotted border-[#8b5e3c]/30 mb-0.5" />
                <div className="h-1.5 w-6 rounded bg-[#5c3d1e]/70" />
              </div>
              <div className="h-1 rounded w-3/4 bg-[#8b5e3c]/30 mt-0.5" />
            </div>
          ))}
        </div>
      </div>
    ),
    grid: (
      <div className="w-full h-full bg-[#0f0f0f] flex flex-col overflow-hidden">
        <div className="h-6 border-b border-white/10 flex items-center px-2">
          <div className="w-8 h-1.5 rounded bg-white/50" />
        </div>
        <div className="flex-1 p-1.5 grid grid-cols-2 gap-1">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="rounded-lg overflow-hidden bg-[#1a1a1a] relative aspect-square">
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              <div className="absolute bottom-1 left-1 right-1">
                <div className="h-1 rounded bg-white/70 mb-0.5 w-3/4" />
                <div className="h-1 rounded bg-[#e11d48] w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
  };

  return (
    <div className={`relative w-full aspect-[9/16] max-h-52 rounded-xl overflow-hidden border-2 transition-all duration-200 ${isActive ? 'border-blue-500 shadow-lg shadow-blue-500/20' : 'border-gray-200 hover:border-gray-300'}`}>
      {previews[styleId]}
      {isActive && (
        <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center shadow-lg">
          <Check className="w-3.5 h-3.5 text-white" />
        </div>
      )}
    </div>
  );
};

export function MenuStyleSelector({ restaurant, onUpdate }: MenuStyleSelectorProps) {
  const currentStyle: MenuStyle = (restaurant.menu_style as MenuStyle) || 'elegant';
  const [selectedStyle, setSelectedStyle] = useState<MenuStyle>(currentStyle);
  const [saving, setSaving] = useState(false);

  const hasChanges = selectedStyle !== currentStyle;

  const handleSave = async () => {
    setSaving(true);
    await updateRestaurant(restaurant.id, { menu_style: selectedStyle } as any);
    setSaving(false);
    onUpdate();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Palette className="w-5 h-5" />
          Estilo del Menú
        </CardTitle>
        <p className="text-sm text-gray-500 mt-1">
          Elegí cómo se ve tu menú para tus clientes. La URL no cambia.
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
          {MENU_STYLES.filter((style) => (style.id !== "modern" && style.id !== "grid"  )).map((style) => (
           
                          <div
              key={style.id}
              className="cursor-pointer"
              onClick={() => setSelectedStyle(style.id)}
            > {style.id}
              <StylePreview styleId={style.id} isActive={selectedStyle === style.id} />
              <div className="mt-2 text-center">
                <p className={`text-sm font-semibold transition-colors ${selectedStyle === style.id ? 'text-blue-600' : 'text-gray-700'}`}>
                  {style.name}
                </p>
                <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{style.description}</p>
              </div>
            </div>
            
          

          ))}
        </div>

        <div className="flex items-center justify-between pt-4 border-t">
          <div className="text-sm text-gray-500">
            {hasChanges ? (
              <span className="text-amber-600 font-medium">⚠ Cambios sin guardar</span>
            ) : (
              <span>Estilo actual: <span className="font-medium text-gray-700">{MENU_STYLES.find(s => s.id === currentStyle)?.name}</span></span>
            )}
          </div>
          <Button
            onClick={handleSave}
            disabled={!hasChanges || saving}
            className="gap-2"
          >
            {saving ? (
              <><Loader2 className="w-4 h-4 animate-spin" />Guardando...</>
            ) : (
              <><Check className="w-4 h-4" />Aplicar estilo</>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}