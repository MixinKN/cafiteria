import { useQuery } from '@tanstack/react-query';
import { menuApi } from '@/lib/api';

export function useMenu() {
  return useQuery({
    queryKey: ['menu'],
    queryFn: () => menuApi.getAll(),
  });
}

export function useTodayMenu(excludeIngredients?: string[]) {
  return useQuery({
    queryKey: ['menu', 'today', excludeIngredients],
    queryFn: () => menuApi.getToday(excludeIngredients),
  });
}

export function useWeekdayMenu(weekday: number, excludeIngredients?: string[]) {
  return useQuery({
    queryKey: ['menu', 'weekday', weekday, excludeIngredients],
    queryFn: () => menuApi.getByWeekday(weekday, excludeIngredients),
    enabled: weekday >= 1 && weekday <= 7,
  });
}
