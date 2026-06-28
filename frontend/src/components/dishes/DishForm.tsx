'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Dish, Ingredient } from '@/types';
import { ingredientsApi } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';

const dishSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  imageUrl: z.string().url().optional().or(z.literal('')),
  price: z.number().min(0, 'Price must be positive'),
  calories: z.number().min(0, 'Calories must be positive'),
  proteins: z.number().min(0, 'Proteins must be positive'),
  fats: z.number().min(0, 'Fats must be positive'),
  carbs: z.number().min(0, 'Carbs must be positive'),
  isActive: z.boolean(),
  ingredientIds: z.array(z.string()),
});

type DishFormData = z.infer<typeof dishSchema>;

interface DishFormProps {
  dish?: Dish;
  onSubmit: (data: any) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export function DishForm({ dish, onSubmit, onCancel, isSubmitting }: DishFormProps) {
  const { data: ingredients = [] } = useQuery({
    queryKey: ['ingredients'],
    queryFn: ingredientsApi.getAll,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<DishFormData>({
    resolver: zodResolver(dishSchema),
    defaultValues: dish
      ? {
          name: dish.name,
          description: dish.description,
          imageUrl: dish.imageUrl || '',
          price: Number(dish.price),
          calories: dish.calories,
          proteins: Number(dish.proteins),
          fats: Number(dish.fats),
          carbs: Number(dish.carbs),
          isActive: dish.isActive,
          ingredientIds: dish.ingredients.map((di) => di.ingredientId),
        }
      : {
          isActive: true,
          ingredientIds: [],
        },
  });

  const selectedIngredients = watch('ingredientIds') || [];

  const toggleIngredient = (ingredientId: string) => {
    const current = selectedIngredients;
    const newValue = current.includes(ingredientId)
      ? current.filter((id) => id !== ingredientId)
      : [...current, ingredientId];
    setValue('ingredientIds', newValue);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" {...register('name')} />
          {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="price">Price ($)</Label>
          <Input
            id="price"
            type="number"
            step="0.01"
            {...register('price', { valueAsNumber: true })}
          />
          {errors.price && <p className="text-sm text-destructive">{errors.price.message}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <textarea
          id="description"
          className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          {...register('description')}
        />
        {errors.description && (
          <p className="text-sm text-destructive">{errors.description.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="imageUrl">Image URL (optional)</Label>
        <Input id="imageUrl" type="url" {...register('imageUrl')} />
        {errors.imageUrl && <p className="text-sm text-destructive">{errors.imageUrl.message}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <div className="space-y-2">
          <Label htmlFor="calories">Calories</Label>
          <Input
            id="calories"
            type="number"
            {...register('calories', { valueAsNumber: true })}
          />
          {errors.calories && (
            <p className="text-sm text-destructive">{errors.calories.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="proteins">Proteins (g)</Label>
          <Input
            id="proteins"
            type="number"
            step="0.01"
            {...register('proteins', { valueAsNumber: true })}
          />
          {errors.proteins && (
            <p className="text-sm text-destructive">{errors.proteins.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="fats">Fats (g)</Label>
          <Input
            id="fats"
            type="number"
            step="0.01"
            {...register('fats', { valueAsNumber: true })}
          />
          {errors.fats && <p className="text-sm text-destructive">{errors.fats.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="carbs">Carbs (g)</Label>
          <Input
            id="carbs"
            type="number"
            step="0.01"
            {...register('carbs', { valueAsNumber: true })}
          />
          {errors.carbs && <p className="text-sm text-destructive">{errors.carbs.message}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Ingredients</Label>
        <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
          {ingredients.map((ingredient) => (
            <div key={ingredient.id} className="flex items-center space-x-2">
              <Checkbox
                id={ingredient.id}
                checked={selectedIngredients.includes(ingredient.id)}
                onCheckedChange={() => toggleIngredient(ingredient.id)}
              />
              <label
                htmlFor={ingredient.id}
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                {ingredient.name}
              </label>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <Checkbox id="isActive" {...register('isActive')} />
        <label
          htmlFor="isActive"
          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
        >
          Active
        </label>
      </div>

      <div className="flex gap-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : dish ? 'Update Dish' : 'Create Dish'}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
