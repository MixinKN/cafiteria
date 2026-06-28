'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { menuApi, dishesApi } from '@/lib/api';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/components/ui/use-toast';
import { getWeekdayName } from '@/lib/utils';
import { Plus, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export function MenuBuilder() {
  const [selectedWeekday, setSelectedWeekday] = useState(1);
  const [isAddingDish, setIsAddingDish] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: menus = [] } = useQuery({
    queryKey: ['menus'],
    queryFn: menuApi.getAll,
  });

  const { data: dishes = [] } = useQuery({
    queryKey: ['all-dishes'],
    queryFn: () => dishesApi.getAll({ isActive: true }),
    select: (data) => data.data,
  });

  const currentMenu = menus.find((m) => m.weekday === selectedWeekday);

  const assignDishMutation = useMutation({
    mutationFn: ({ menuId, dishId }: { menuId: string; dishId: string }) =>
      menuApi.assignDish(menuId, { dishId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menus'] });
      toast({ title: 'Success', description: 'Dish added to menu' });
      setIsAddingDish(false);
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to add dish',
        variant: 'destructive',
      });
    },
  });

  const removeDishMutation = useMutation({
    mutationFn: ({ menuId, dishId }: { menuId: string; dishId: string }) =>
      menuApi.removeDish(menuId, dishId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menus'] });
      toast({ title: 'Success', description: 'Dish removed from menu' });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to remove dish',
        variant: 'destructive',
      });
    },
  });

  const createMenuMutation = useMutation({
    mutationFn: (weekday: number) => menuApi.create({ weekday }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menus'] });
      toast({ title: 'Success', description: 'Menu created' });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to create menu',
        variant: 'destructive',
      });
    },
  });

  const handleAddDish = (dishId: string) => {
    if (!currentMenu) {
      createMenuMutation.mutate(selectedWeekday, {
        onSuccess: (newMenu) => {
          assignDishMutation.mutate({ menuId: newMenu.id, dishId });
        },
      });
    } else {
      assignDishMutation.mutate({ menuId: currentMenu.id, dishId });
    }
  };

  const handleRemoveDish = (dishId: string) => {
    if (!currentMenu) return;
    if (confirm('Remove this dish from the menu?')) {
      removeDishMutation.mutate({ menuId: currentMenu.id, dishId });
    }
  };

  const assignedDishIds = currentMenu?.menuDishes?.map((md) => md.dish.id) || [];
  const availableDishes = dishes.filter((d) => !assignedDishIds.includes(d.id));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-7 gap-2">
        {[1, 2, 3, 4, 5, 6, 7].map((weekday) => (
          <Button
            key={weekday}
            variant={selectedWeekday === weekday ? 'default' : 'outline'}
            onClick={() => setSelectedWeekday(weekday)}
            className="flex flex-col h-auto py-3"
          >
            <span className="text-xs">{getWeekdayName(weekday).slice(0, 3)}</span>
            <Badge variant="secondary" className="mt-1">
              {menus.find((m) => m.weekday === weekday)?.menuDishes?.length || 0}
            </Badge>
          </Button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{getWeekdayName(selectedWeekday)} Menu</CardTitle>
            <Button onClick={() => setIsAddingDish(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Dish
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {!currentMenu || currentMenu.menuDishes.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>No dishes assigned to this day</p>
              <Button variant="link" onClick={() => setIsAddingDish(true)}>
                Add your first dish
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {currentMenu.menuDishes
                .sort((a, b) => a.position - b.position)
                .map((md) => (
                  <Card key={md.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold">{md.dish.name}</h4>
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {md.dish.description}
                          </p>
                          <p className="text-sm font-semibold mt-2">
                            ${Number(md.dish.price).toFixed(2)}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive"
                          onClick={() => handleRemoveDish(md.dish.id)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isAddingDish} onOpenChange={setIsAddingDish}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Dish to {getWeekdayName(selectedWeekday)}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4">
            {availableDishes.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                All dishes are already assigned to this day
              </p>
            ) : (
              availableDishes.map((dish) => (
                <Card key={dish.id} className="cursor-pointer hover:bg-accent transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-semibold">{dish.name}</h4>
                        <p className="text-sm text-muted-foreground">{dish.description}</p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                          <span>{dish.calories} cal</span>
                          <span>P: {dish.proteins}g</span>
                          <span>F: {dish.fats}g</span>
                          <span>C: {dish.carbs}g</span>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => handleAddDish(dish.id)}
                        disabled={assignDishMutation.isPending}
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Add
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
