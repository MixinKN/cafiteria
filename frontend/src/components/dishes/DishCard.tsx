'use client';

import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dish } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { useCart } from '@/hooks/useCart';
import { Plus, Flame, Pizza } from 'lucide-react';
import Image from 'next/image';

interface DishCardProps {
    dish: Dish;
    isAvailableToday?: boolean;
}

export function DishCard({ dish, isAvailableToday = true }: DishCardProps) {
    const { addToCart } = useCart();

    return (
        <Card className={`overflow-hidden transition-shadow h-[420px] flex flex-col ${isAvailableToday ? 'hover:shadow-lg' : 'opacity-60'}`}>
            <CardHeader className="p-0">
                <div className="relative h-48 w-full bg-gray-100">
                    {dish.imageUrl ? (
                        <Image src={dish.imageUrl} alt={dish.name} fill className="object-cover" />
                    ) : (
                        <div className="flex h-full items-center justify-center text-gray-400">
                            <Pizza className="h-16 w-16" />
                        </div>
                    )}
                    <div className="absolute right-2 top-2">
                        <Badge variant="secondary" className="bg-white/90">
                            {formatCurrency(Number(dish.price))}
                        </Badge>
                    </div>
                    {!isAvailableToday && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                            <Badge variant="destructive" className="text-sm">
                                Not Available Today
                            </Badge>
                        </div>
                    )}
                </div>
            </CardHeader>

            <CardContent className="p-4 flex-1">
                <h3 className="font-semibold text-lg mb-1">{dish.name}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{dish.description}</p>

                <div className="flex items-center gap-4 text-xs text-muted-foreground mb-2">
                    <div className="flex items-center gap-1">
                        <Flame className="h-3 w-3" />
                        {dish.calories} cal
                    </div>
                    <span>P: {dish.proteins}g</span>
                    <span>F: {dish.fats}g</span>
                    <span>C: {dish.carbs}g</span>
                </div>

                {dish.ingredients && dish.ingredients.length > 0 && (
                    <div className="mt-2">
                        <p className="text-xs text-muted-foreground">
                            Contains: {dish.ingredients.map((di) => di.ingredient.name).join(', ')}
                        </p>
                    </div>
                )}
            </CardContent>

            <CardFooter className="p-4 pt-0 mt-auto">
                <Button
                    className="w-full mt-auto"
                    onClick={() => addToCart(dish)}
                    disabled={!isAvailableToday}
                >
                    <Plus className="mr-2 h-4 w-4" />
                    {isAvailableToday ? 'Add to Cart' : 'Not Available'}
                </Button>
            </CardFooter>
        </Card>
    );
}