import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Search, Power, Save } from 'lucide-react';
import { toggleProductAvailability, updateProduct } from '@/lib/supabase-api';
import type { Product, Category } from '@/lib/supabase-api';

interface QuickProductManagerProps {
  products: Product[];
  categories: Category[];
  onUpdate: () => void;
}

export function QuickProductManager({ products, categories, onUpdate }: QuickProductManagerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [editingPrices, setEditingPrices] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<Record<string, boolean>>({});

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getCategoryName = (categoryId: string) => {
    return categories.find(c => c.id === categoryId)?.name || 'Sin categoría';
  };

  const handleToggleAvailability = async (productId: string) => {
    await toggleProductAvailability(productId);
    onUpdate();
  };

  const handlePriceChange = (productId: string, value: string) => {
    setEditingPrices(prev => ({ ...prev, [productId]: value }));
  };

  const handleSavePrice = async (productId: string) => {
    const priceStr = editingPrices[productId];
    if (!priceStr) return;

    const price = parseFloat(priceStr);
    if (isNaN(price) || price < 0) return;

    setSaving(prev => ({ ...prev, [productId]: true }));
    
    await updateProduct(productId, { price });
    onUpdate();
    
    setEditingPrices(prev => {
      const newState = { ...prev };
      delete newState[productId];
      return newState;
    });
    
    setSaving(prev => ({ ...prev, [productId]: false }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Power className="w-5 h-5" />
          Gestión Rápida de Productos
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Buscar producto..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="space-y-2 max-h-[400px] overflow-y-auto">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className={`flex items-center justify-between p-3 rounded-lg border ${
                product.is_available ? 'bg-white' : 'bg-gray-50'
              }`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className={`font-medium truncate ${!product.is_available && 'text-gray-400'}`}>
                    {product.name}
                  </span>
                  <span className="text-xs text-gray-500">
                    {getCategoryName(product.category_id)}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex items-center gap-1">
                    <span className="text-sm text-gray-500">$</span>
                    <Input
                      type="number"
                      value={editingPrices[product.id] ?? product.price}
                      onChange={(e) => handlePriceChange(product.id, e.target.value)}
                      className="w-20 h-7 text-sm"
                      min="0"
                      step="0.01"
                    />
                    {editingPrices[product.id] !== undefined && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0"
                        onClick={() => handleSavePrice(product.id)}
                        disabled={saving[product.id]}
                      >
                        <Save className="w-3 h-3" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className={`text-xs ${product.is_available ? 'text-green-600' : 'text-red-500'}`}>
                  {product.is_available ? 'Activo' : 'Pausado'}
                </span>
                <Switch
                  checked={product.is_available}
                  onCheckedChange={() => handleToggleAvailability(product.id)}
                />
              </div>
            </div>
          ))}

          {filteredProducts.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No se encontraron productos
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
