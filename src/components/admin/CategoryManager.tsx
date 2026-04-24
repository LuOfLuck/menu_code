import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Folder, Plus, Trash2, GripVertical } from 'lucide-react';
import { createCategory, deleteCategory } from '@/lib/supabase-api';
import type { Category } from '@/lib/supabase-api';

interface CategoryManagerProps {
  categories: Category[];
  restaurantId: string;
  onUpdate: () => void;
}

export function CategoryManager({ categories, restaurantId, onUpdate }: CategoryManagerProps) {
  const [newCategoryName, setNewCategoryName] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) return;

    await createCategory({
      restaurant_id: restaurantId,
      name: newCategoryName.trim(),
      order_index: categories.length,
    });

    setNewCategoryName('');
    setIsDialogOpen(false);
    onUpdate();
  };

  const handleDeleteCategory = async (categoryId: string) => {
    if (confirm('¿Estás seguro de eliminar esta categoría? Los productos asociados también se eliminarán.')) {
      await deleteCategory(categoryId);
      onUpdate();
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Folder className="w-5 h-5" />
          Categorías
        </CardTitle>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="outline">
              <Plus className="w-4 h-4 mr-1" />
              Nueva
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nueva Categoría</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <Input
                placeholder="Nombre de la categoría"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreateCategory()}
              />
              <Button onClick={handleCreateCategory} className="w-full">
                Crear Categoría
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {categories.map((category, index) => (
            <div
              key={category.id}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <div className="flex items-center gap-2">
                <GripVertical className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-500 w-6">{index + 1}.</span>
                <span className="font-medium">{category.name}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-red-500 hover:text-red-700 hover:bg-red-50"
                onClick={() => handleDeleteCategory(category.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}

          {categories.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No hay categorías. Crea la primera.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
