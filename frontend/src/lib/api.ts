import { axiosInstance } from './axios';
import {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  User,
  Dish,
  Ingredient,
  Order,
  CreateOrderRequest,
  Menu,
  DashboardStats,
} from '@/types';

// Auth API
export const authApi = {
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await axiosInstance.post('/auth/register', data);
    return response.data;
  },

  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await axiosInstance.post('/auth/login', data);
    return response.data;
  },

  logout: async (): Promise<void> => {
    await axiosInstance.post('/auth/logout');
  },

  refreshToken: async (refreshToken: string): Promise<AuthResponse> => {
    const response = await axiosInstance.post('/auth/refresh', { refreshToken });
    return response.data;
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await axiosInstance.get('/users/me');
    return response.data;
  },
};

// Users API
export const usersApi = {
  getAll: async (params?: { page?: number; limit?: number; role?: string }) => {
    const response = await axiosInstance.get('/users', { params });
    return response.data;
  },

  getById: async (id: string): Promise<User> => {
    const response = await axiosInstance.get(`/users/${id}`);
    return response.data;
  },

  create: async (data: any): Promise<User> => {
    const response = await axiosInstance.post('/users', data);
    return response.data;
  },

  update: async (id: string, data: any): Promise<User> => {
    const response = await axiosInstance.put(`/users/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await axiosInstance.delete(`/users/${id}`);
  },
};

// Dishes API
export const dishesApi = {
  getAll: async (params?: { isActive?: boolean; page?: number; limit?: number }) => {
    const response = await axiosInstance.get('/dishes', { params });
    return response.data;
  },

  getById: async (id: string): Promise<Dish> => {
    const response = await axiosInstance.get(`/dishes/${id}`);
    return response.data;
  },

  create: async (data: any): Promise<Dish> => {
    const response = await axiosInstance.post('/dishes', data);
    return response.data;
  },

  update: async (id: string, data: any): Promise<Dish> => {
    const response = await axiosInstance.put(`/dishes/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await axiosInstance.delete(`/dishes/${id}`);
  },
};

// Ingredients API
export const ingredientsApi = {
  getAll: async (): Promise<Ingredient[]> => {
    const response = await axiosInstance.get('/ingredients');
    return response.data;
  },

  getById: async (id: string): Promise<Ingredient> => {
    const response = await axiosInstance.get(`/ingredients/${id}`);
    return response.data;
  },

  create: async (data: { name: string }): Promise<Ingredient> => {
    const response = await axiosInstance.post('/ingredients', data);
    return response.data;
  },

  update: async (id: string, data: { name: string }): Promise<Ingredient> => {
    const response = await axiosInstance.put(`/ingredients/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await axiosInstance.delete(`/ingredients/${id}`);
  },
};

// Orders API
export const ordersApi = {
  getAll: async (params?: { status?: string; page?: number; limit?: number }) => {
    const response = await axiosInstance.get('/orders', { params });
    return response.data;
  },

  getById: async (id: string): Promise<Order> => {
    const response = await axiosInstance.get(`/orders/${id}`);
    return response.data;
  },

  create: async (data: CreateOrderRequest): Promise<Order> => {
    const response = await axiosInstance.post('/orders', data);
    return response.data;
  },

  pay: async (id: string): Promise<Order> => {
    const response = await axiosInstance.put(`/orders/${id}/pay`);
    return response.data;
  },

  cancel: async (id: string): Promise<Order> => {
    const response = await axiosInstance.put(`/orders/${id}/cancel`);
    return response.data;
  },

  updateStatus: async (id: string, status: string): Promise<Order> => {
    const response = await axiosInstance.put(`/orders/${id}/status`, { status });
    return response.data;
  },

  verifyQr: async (qrToken: string): Promise<Order> => {
    const response = await axiosInstance.post('/orders/verify-qr', { qrToken });
    return response.data;
  },

  getTodayOrders: async () => {
    const response = await axiosInstance.get('/orders/today');
    return response.data;
  },
};

// Menu API
export const menuApi = {
  getAll: async (): Promise<Menu[]> => {
    const response = await axiosInstance.get('/menu');
    return response.data;
  },

  getToday: async (excludeIngredients?: string[]): Promise<Menu> => {
    const params = excludeIngredients?.length
      ? { excludeIngredients: excludeIngredients.join(',') }
      : undefined;
    const response = await axiosInstance.get('/menu/today', { params });
    return response.data;
  },

  getByWeekday: async (weekday: number, excludeIngredients?: string[]): Promise<Menu> => {
    const params = excludeIngredients?.length
      ? { excludeIngredients: excludeIngredients.join(',') }
      : undefined;
    const response = await axiosInstance.get(`/menu/weekday/${weekday}`, { params });
    return response.data;
  },

  create: async (data: { weekday: number }): Promise<Menu> => {
    const response = await axiosInstance.post('/menu', data);
    return response.data;
  },

  assignDish: async (menuId: string, data: { dishId: string; position?: number }) => {
    const response = await axiosInstance.post(`/menu/${menuId}/dishes`, data);
    return response.data;
  },

  removeDish: async (menuId: string, dishId: string) => {
    const response = await axiosInstance.delete(`/menu/${menuId}/dishes/${dishId}`);
    return response.data;
  },
};

// Operators API
export const operatorsApi = {
  getActiveOrders: async () => {
    const response = await axiosInstance.get('/operators/active-orders');
    return response.data;
  },

  searchOrders: async (staffNumber: number, businessDate?: string) => {
    const response = await axiosInstance.get('/operators/search', {
      params: { staffNumber, businessDate },
    });
    return response.data;
  },
};

// Statistics API
export const statisticsApi = {
  getDashboard: async (): Promise<DashboardStats> => {
    const response = await axiosInstance.get('/statistics/dashboard');
    return response.data;
  },

  getRevenue: async (startDate?: string, endDate?: string) => {
    const response = await axiosInstance.get('/statistics/revenue', {
      params: { startDate, endDate },
    });
    return response.data;
  },

  getPopularDishes: async (limit?: number) => {
    const response = await axiosInstance.get('/statistics/popular-dishes', {
      params: { limit },
    });
    return response.data;
  },

  getOrdersByStatus: async () => {
    const response = await axiosInstance.get('/statistics/orders-by-status');
    return response.data;
  },
};
