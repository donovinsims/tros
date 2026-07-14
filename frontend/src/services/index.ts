import { mockAuthService } from './mock/authService';
import { mockHomeService } from './mock/homeService';
import { mockMenuService } from './mock/menuService';
import { mockOrderService } from './mock/orderService';
import type { AuthService, HomeService, MenuService, OrderService } from './types';

// Integration seam: replace mock services with real API clients here (one line per service).
export const menuService: MenuService = mockMenuService;
export const homeService: HomeService = mockHomeService;
export const authService: AuthService = mockAuthService;
export const orderService: OrderService = mockOrderService;
