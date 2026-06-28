'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ingredientsApi } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import { AlertCircle } from 'lucide-react';

interface AllergenFilterProps {
  selectedIngredients: string[];
  onChange: (ingredients: string[]) => void;
}

export function AllergenFilter({ selectedIngredients, onChange }: AllergenFilterProps) {
  const { data: ingredients = [], isLoading } = useQuery({
    queryKey: ['ingredients'],
    queryFn: ingredientsApi.getAll,
  });

  const toggleIngredient = (ingredientId: string) => {
    const newSelection = selectedIngredients.includes(ingredientId)
      ? selectedIngredients.filter((id) => id !== ingredientId)
      : [...selectedIngredients, ingredientId];
    onChange(newSelection);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertCircle className="h-5 w-5" />
          Allergen Filter
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading ingredients...</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {ingredients.map((ingredient) => (
              <div key={ingredient.id} className="flex items-center space-x-2">
                <Checkbox
                  id={`filter-${ingredient.id}`}
                  checked={selectedIngredients.includes(ingredient.id)}
                  onCheckedChange={() => toggleIngredient(ingredient.id)}
                />
                <label
                  htmlFor={`filter-${ingredient.id}`}
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  {ingredient.name}
                </label>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
