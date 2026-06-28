'use client';

import { DishCard } from './DishCard';
import { Dish } from '@/types';

interface DishListProps {
  dishes: Dish[];
}

export function DishList({ dishes }: DishListProps) {
  if (dishes.length === 0) {
    return (
      <div className="py-12 text-center text-muted-foreground">
        No dishes available
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {dishes.map((dish) => (
        <DishCard key={dish.id} dish={dish} />
      ))}
    </div>
  );
}
