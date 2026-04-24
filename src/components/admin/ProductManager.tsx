import { useState, useRef  } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Package, Plus, Trash2, Edit2, Upload, X } from 'lucide-react';
import { createProduct, deleteProduct, updateProduct } from '@/lib/supabase-api';
import type { Product, Category } from '@/lib/supabase-api';
import { supabase } from '@/lib/supabase'; //
interface ProductManagerProps {
  products: Product[];
  categories: Category[];
  restaurantId: string;
  onUpdate: () => void;
}

interface ProductFormData {
  name: string;
  description: string;
  price: string;
  category_id: string;
  image_url: string;
  is_available: boolean;
}

const initialFormData: ProductFormData = {
  name: '',
  description: '',
  price: '',
  category_id: '',
  image_url: '',
  is_available: true,
};

export function ProductManager({ products, categories, restaurantId, onUpdate }: ProductManagerProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<ProductFormData>(initialFormData);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const resetForm = () => {
    setFormData(initialFormData);
    setEditingProduct(null);
  };

  const handleOpenDialog = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        description: product.description || '',
        price: product.price.toString(),
        category_id: product.category_id,
        image_url: product.image_url || '',
        is_available: product.is_available,
      });
    } else {
      resetForm();
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.name.trim() || !formData.category_id || !formData.price) return;

    const productData = {
      restaurant_id: restaurantId,
      category_id: formData.category_id,
      name: formData.name.trim(),
      description: formData.description.trim() || undefined,
      price: parseFloat(formData.price),
      image_url: formData.image_url.trim() || undefined,
      is_available: formData.is_available,
    };
    // Si estamos editando y cambió la imagen, eliminar la anterior
    if (editingProduct && editingProduct.image_url && editingProduct.image_url !== formData.image_url) {
      try {
        const oldPath = editingProduct.image_url.split('/').slice(-2).join('/'); // extraer path
        await supabase.storage.from('product-images').remove([oldPath]);
    } catch (e) {
      console.error('Error eliminando imagen anterior:', e);
    }
  }

    if (editingProduct) {
      await updateProduct(editingProduct.id, productData);
    } else {
      await createProduct(productData);
    }


    resetForm();
    setIsDialogOpen(false);
    onUpdate();
  };

const handleDeleteProduct = async (product: Product) => { // Recibe el objeto completo
  console.log("Producto a borrar:", product);
  if (!product.id) {
    console.error("No se encontró el ID del producto");
    return;
  }

  if (confirm('¿Estás seguro de eliminar este producto?')) {
    try {
      // 1. Borrar imagen del Storage (mantenemos tu lógica)
      if (product.image_url) {
        const urlParts = product.image_url.split('/product-images/');
        if (urlParts.length > 1) {
          await supabase.storage.from('product-images').remove([urlParts[1]]);
        }
      }

      // 2. Llamar a la API enviando el ID
      // REVISA AQUÍ: Asegúrate de pasar product.id
      await deleteProduct(product.id); 
      
      onUpdate();
    } catch (error) {
      console.error('Error al eliminar:', error);
    }
  }
};

  const getCategoryName = (categoryId: string) => {
    return categories.find(c => c.id === categoryId)?.name || 'Sin categoría';
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validaciones
    if (!file.type.startsWith('image/')) {
      alert('Por favor selecciona una imagen válida');
      return;
    }

    if (file.size > 2 * 1024 * 1024) { // 2MB máximo
      alert('La imagen no debe superar 2MB');
      return;
    }

    setUploading(true);

    try {
      // Generar nombre único
      const fileExt = file.name.split('.').pop();
      const fileName = `${restaurantId}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

      // Subir a Supabase Storage
      const { error } = await supabase.storage
        .from('product-images') // nombre de tu bucket
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) throw error;

      // Obtener URL pública
      const { data: { publicUrl } } = supabase.storage
        .from('product-images')
        .getPublicUrl(fileName);

      // Guardar URL en el formulario
      setFormData(prev => ({ ...prev, image_url: publicUrl }));

    } catch (error) {
      console.error('Error subiendo imagen:', error);
      alert('Error al subir la imagen. Intenta de nuevo.');
    } finally {
      setUploading(false);
      // Limpiar input para permitir subir la misma imagen de nuevo
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Package className="w-5 h-5" />
          Productos
        </CardTitle>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" onClick={() => handleOpenDialog()}>
              <Plus className="w-4 h-4 mr-1" />
              Nuevo Producto
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingProduct ? 'Editar Producto' : 'Nuevo Producto'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Nombre *</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Ej: Pizza Muzzarella"
                />
              </div>

              <div className="space-y-2">
                <Label>Categoría *</Label>
                <Select
                  value={formData.category_id}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, category_id: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Descripción</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Ingredientes, detalles..."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label>Precio *</Label>
                <Input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                />
              </div>

              <div className="space-y-2">
                <Label>Imagen del producto</Label>
                
                {/* Input file oculto */}
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                
                {/* Preview de la imagen */}
                {formData.image_url ? (
                  <div className="relative w-full h-48 rounded-lg overflow-hidden">
                    <img 
                      src={formData.image_url} 
                      alt="Preview" 
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, image_url: '' }))}
                      className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="w-full h-48 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center gap-2 hover:border-gray-400 transition-colors disabled:opacity-50"
                  >
                    {uploading ? (
                      <span className="text-gray-500">Subiendo...</span>
                    ) : (
                      <>
                        <Upload className="w-8 h-8 text-gray-400" />
                        <span className="text-gray-500">Haz clic para subir imagen</span>
                        <span className="text-xs text-gray-400">JPG, PNG, WebP</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_available"
                  checked={formData.is_available}
                  onChange={(e) => setFormData(prev => ({ ...prev, is_available: e.target.checked }))}
                  className="w-4 h-4"
                />
                <Label htmlFor="is_available" className="cursor-pointer">
                  Producto disponible
                </Label>
              </div>

              <Button onClick={handleSubmit} className="w-full">
                {editingProduct ? 'Guardar Cambios' : 'Crear Producto'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 max-h-[400px] overflow-y-auto">
          {products.map((product) => (
            <div
              key={product.id}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <div className="flex items-center gap-3">
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-12 h-12 rounded object-cover"
                  />
                ) : (
                  <div className="w-12 h-12 rounded bg-gray-200 flex items-center justify-center">
                    <Package className="w-5 h-5 text-gray-400" />
                  </div>
                )}
                <div>
                  <p className="font-medium">{product.name}</p>
                  <p className="text-sm text-gray-500">
                    {getCategoryName(product.category_id)} · ${product.price.toLocaleString('es-AR')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleOpenDialog(product)}
                >
                  <Edit2 className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-500 hover:text-red-700 hover:bg-red-50"
                  onClick={() => handleDeleteProduct(product)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}

          {products.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No hay productos. Crea el primero.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
