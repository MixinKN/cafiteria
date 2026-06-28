import { useCartStore } from '@/store/cartStore';
import { Dish } from '@/types';

export function useCart() {
  const {
    items,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    getTotalItems,
    getTotalPrice,
  } = useCartStore();

  return {
    items,
    addToCart: (dish: Dish, quantity?: number) => addItem(dish, quantity),
    removeFromCart: (dishId: string) => removeItem(dishId),
    updateQuantity: (dishId: string, quantity: number) => updateQuantity(dishId, quantity),
    clearCart,
    totalItems: getTotalItems(),
    totalPrice: getTotalPrice(),
  };
}
