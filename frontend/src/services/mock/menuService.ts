import type { CategoryId, CategoryInfo, MenuSection } from '../../types/domain';
import { CATEGORIES, MENU } from '../../data/menu';
import { delay, type MenuService } from '../types';

export const mockMenuService: MenuService = {
  async getCategories(): Promise<CategoryInfo[]> {
    await delay(150);
    return CATEGORIES;
  },
  async getSections(category: CategoryId): Promise<MenuSection[]> {
    await delay(120);
    return MENU[category] ?? [];
  },
};
