import { useState, useRef  } from 'react';
import { Upload, X } from 'lucide-react'; // agregar iconos
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Settings, Save } from 'lucide-react';
import { updateRestaurant } from '@/lib/supabase-api';
import type { Restaurant } from '@/lib/supabase-api';
import { supabase } from '@/lib/supabase'; // tu cliente de supabase

interface RestaurantSettingsProps {
  restaurant: Restaurant;
  onUpdate: () => void;
}

export function RestaurantSettings({ restaurant, onUpdate }: RestaurantSettingsProps) {
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    name: restaurant.name,
    slug: restaurant.slug,
    whatsapp_number: restaurant.whatsapp_number,
    primary_color: restaurant.primary_color,
    logo_url: restaurant.logo_url || '',
  });
  const [saving, setSaving] = useState(false);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Por favor selecciona una imagen válida');
      return;
    }

    if (file.size > 1 * 1024 * 1024) {
      alert('El logo no debe superar 1MB');
      return;
    }

    setUploadingLogo(true);

    try {
      const fileExt = file.name.split('.').pop();
      // Estructura: logos/{restaurant_id}/{timestamp}.{ext}
      const fileName = `logos/${restaurant.id}/${Date.now()}.${fileExt}`;

      const { error } = await supabase.storage
        .from('restaurant-assets')  // <-- Bucket para logos
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: true
        });

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage
        .from('restaurant-assets')
        .getPublicUrl(fileName);

      setFormData(prev => ({ ...prev, logo_url: publicUrl }));

    } catch (error) {
      console.error('Error subiendo logo:', error);
      alert('Error al subir el logo: ' + (error as Error).message);
    } finally {
      setUploadingLogo(false);
      if (logoInputRef.current) {
        logoInputRef.current.value = '';
      }
    }
  };

  const handleSubmit = async () => {
    setSaving(true);
    
    if (restaurant.logo_url && restaurant.logo_url !== formData.logo_url) {
      try {
        const url = new URL(restaurant.logo_url);
        const pathParts = url.pathname.split('/');
        const filePath = pathParts.slice(pathParts.indexOf('restaurant-assets') + 1).join('/');
        
        await supabase.storage.from('restaurant-assets').remove([filePath]);
      } catch (e) {
        console.error('Error eliminando logo anterior:', e);
      }
    }

    await updateRestaurant(restaurant.id, {
      name: formData.name,
      slug: formData.slug,
      whatsapp_number: formData.whatsapp_number,
      primary_color: formData.primary_color,
      logo_url: formData.logo_url || undefined,
    });
    
    setTimeout(() => {
      setSaving(false);
      onUpdate();
    }, 500);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="w-5 h-5" />
          Configuración del Restaurante
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Nombre del Restaurante</Label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            />
          </div>

          <div className="space-y-2">
            <Label>Slug (URL amigable)</Label>
            <div className="flex items-center gap-2">
              <span className="text-gray-500 text-sm">/menu/</span>
              <Input
                value={formData.slug}
                onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
              />
            </div>
            <p className="text-xs text-gray-500">
              Esta será la URL de tu menú: menu.luofluck.tech/{formData.slug}
            </p>
             <p className="text-xs text-red-500">
                ¡Cuidado! Cambiar esta información invalidará o actualizará los QR y enlaces generados previamente.
             </p>
          </div>

          <div className="space-y-2">
            <Label>Número de WhatsApp (Para el menu)</Label>
            <Input
              value={formData.whatsapp_number}
              onChange={(e) => setFormData(prev => ({ ...prev, whatsapp_number: e.target.value }))}
              placeholder="5491123456789"
            />
            <p className="text-xs text-gray-500">
              Incluye código de país sin el +
            </p>
          </div>

          <div className="space-y-2">
            <Label>Color Principal</Label>
            <div className="flex items-center gap-2">
              <Input
                type="color"
                value={formData.primary_color}
                onChange={(e) => setFormData(prev => ({ ...prev, primary_color: e.target.value }))}
                className="w-16 h-10 p-1"
              />
              <Input
                value={formData.primary_color}
                onChange={(e) => setFormData(prev => ({ ...prev, primary_color: e.target.value }))}
                className="flex-1"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Logo del Restaurante</Label>
            
            {/* Input file oculto */}
            <input
              type="file"
              ref={logoInputRef}
              accept="image/*"
              onChange={handleLogoUpload}
              className="hidden"
            />
            
            {/* Preview del logo */}
            {formData.logo_url ? (
              <div className="relative w-32 h-32 rounded-lg overflow-hidden border">
                <img 
                  src={formData.logo_url} 
                  alt="Logo preview" 
                  className="w-full h-full object-contain bg-white"
                />
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, logo_url: '' }))}
                  className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                disabled={uploadingLogo}
                className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center gap-1 hover:border-gray-400 transition-colors disabled:opacity-50"
              >
                {uploadingLogo ? (
                  <span className="text-gray-500 text-xs">Subiendo...</span>
                ) : (
                  <>
                    <Upload className="w-6 h-6 text-gray-400" />
                    <span className="text-gray-500 text-xs">Subir logo</span>
                  </>
                )}
              </button>
            )}
            <p className="text-xs text-gray-500">
              Recomendado: PNG con fondo transparente, 200x200px
            </p>
          </div>

          <Button 
            onClick={handleSubmit} 
            className="w-full"
            disabled={saving}
          >
            <Save className="w-4 h-4 mr-1" />
            {saving ? 'Guardando...' : 'Guardar Cambios'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
