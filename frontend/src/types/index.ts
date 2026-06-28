export enum Role {
  ADMIN = 'ADMIN',
  CUSTOMER = 'CUSTOMER',
  OPERATOR = 'OPERATOR',
}

export enum OrderStatus {
  PENDING_PAYMENT = 'PENDING_PAYMENT',
  PAID = 'PAID',
  READY_FOR_PICKUP = 'READY_FOR_PICKUP',
  ISSUED = 'ISSUED',
  CANCELLED = 'CANCELLED',
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
  role?: Role;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface Ingredient {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface DishIngredient {
  id: string;
  dishId: string;
  ingredientId: string;
  ingredient: Ingredient;
}

export interface Dish {
  id: string;
  name: string;
  description: string;
  imageUrl?: string;
  price: number;
  calories: number;
  proteins: number;
  fats: number;
  carbs: number;
  isActive: boolean;
  ingredients: DishIngredient[];
  createdAt: string;
  updatedAt: string;
}

export interface OrderDish {
  id: string;
  orderId: string;
  dishId: string;
  quantity: number;
  price: number;
  dish: Dish;
}

export interface Order {
  id: string;
  staffNumber: number;
  businessDate: string;
  qrToken?: string;
  qrCodeDataUrl?: string;
  status: OrderStatus;
  totalPrice: number;
  userId: string;
  user?: User;
  orderDishes: OrderDish[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderRequest {
  dishes: {
    dishId: string;
    quantity: number;
  }[];
}

export interface Menu {
  id: string;
  weekday: number;
  dishes: Dish[];
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalRevenue: number;
  ordersToday: number;
  activeOrders: number;
  averageOrderValue: number;
  todayRevenue: number;
  popularDishes: {
    dish: Dish;
    ordersCount: number;
    totalQuantity: number;
  }[];
}

export interface CartItem {
  dish: Dish;
  quantity: number;
}
