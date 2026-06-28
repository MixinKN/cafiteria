import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { dishesApi } from '@/lib/api';
import { useToast } from '@/components/ui/use-toast';

export function useDishes(params?: { isActive?: boolean; page?: number; limit?: number }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const dishesQuery = useQuery({
    queryKey: ['dishes', params],
    queryFn: () => dishesApi.getAll(params),
  });

  const createDishMutation = useMutation({
    mutationFn: (data: any) => dishesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dishes'] });
      toast({
        title: 'Success',
        description: 'Dish created successfully',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to create dish',
        variant: 'destructive',
      });
    },
  });

  const updateDishMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => dishesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dishes'] });
      toast({
        title: 'Success',
        description: 'Dish updated successfully',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to update dish',
        variant: 'destructive',
      });
    },
  });

  const deleteDishMutation = useMutation({
    mutationFn: (id: string) => dishesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dishes'] });
      toast({
        title: 'Success',
        description: 'Dish deleted successfully',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to delete dish',
        variant: 'destructive',
      });
    },
  });

  return {
    dishes: dishesQuery.data?.data || [],
    meta: dishesQuery.data?.meta,
    isLoading: dishesQuery.isLoading,
    createDish: createDishMutation.mutate,
    updateDish: updateDishMutation.mutate,
    deleteDish: deleteDishMutation.mutate,
    isCreating: createDishMutation.isPending,
    isUpdating: updateDishMutation.isPending,
    isDeleting: deleteDishMutation.isPending,
  };
}
