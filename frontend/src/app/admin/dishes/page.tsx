'use client';

import { useState } from 'react';
import { DishesTable } from '@/components/admin/DishesTable';
import { DishForm } from '@/components/dishes/DishForm';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useDishes } from '@/hooks/useDishes';
import { Dish } from '@/types';
import { Plus } from 'lucide-react';

export default function AdminDishesPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingDish, setEditingDish] = useState<Dish | undefined>(undefined);
  const { createDish, updateDish, isCreating, isUpdating } = useDishes();

  const handleCreate = () => {
    setEditingDish(undefined);
    setIsDialogOpen(true);
  };

  const handleEdit = (dish: Dish) => {
    setEditingDish(dish);
    setIsDialogOpen(true);
  };

  const handleSubmit = (data: any) => {
    if (editingDish) {
      updateDish(
        { id: editingDish.id, data },
        {
          onSuccess: () => {
            setIsDialogOpen(false);
            setEditingDish(undefined);
          },
        }
      );
    } else {
      createDish(data, {
        onSuccess: () => {
          setIsDialogOpen(false);
        },
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dishes</h1>
          <p className="text-muted-foreground">Manage your menu dishes</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Add Dish
        </Button>
      </div>

      <DishesTable onEdit={handleEdit} />

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingDish ? 'Edit Dish' : 'Create Dish'}</DialogTitle>
          </DialogHeader>
          <DishForm
            dish={editingDish}
            onSubmit={handleSubmit}
            onCancel={() => {
              setIsDialogOpen(false);
              setEditingDish(undefined);
            }}
            isSubmitting={isCreating || isUpdating}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
