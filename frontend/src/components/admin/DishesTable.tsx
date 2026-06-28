'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useDishes } from '@/hooks/useDishes';
import { Dish } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { Edit, Trash2 } from 'lucide-react';

interface DishesTableProps {
  onEdit: (dish: Dish) => void;
}

export function DishesTable({ onEdit }: DishesTableProps) {
  const { dishes, isLoading, deleteDish } = useDishes();

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this dish?')) {
      deleteDish(id);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="mt-4 text-muted-foreground">Loading dishes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-md border bg-white">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Price</TableHead>
            <TableHead>Calories</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {dishes.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                No dishes found
              </TableCell>
            </TableRow>
          ) : (
            dishes.map((dish) => (
              <TableRow key={dish.id}>
                <TableCell>
                  <div>
                    <p className="font-medium">{dish.name}</p>
                    <p className="text-sm text-muted-foreground line-clamp-1">
                      {dish.description}
                    </p>
                  </div>
                </TableCell>
                <TableCell>{formatCurrency(Number(dish.price))}</TableCell>
                <TableCell>{dish.calories} cal</TableCell>
                <TableCell>
                  <Badge variant={dish.isActive ? 'default' : 'secondary'}>
                    {dish.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="icon" onClick={() => onEdit(dish)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive"
                      onClick={() => handleDelete(dish.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}