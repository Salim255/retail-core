import {
  Category,
  CategoryErrorCode,
  CategoryStatus,
} from '../../types/category-manager.types.js';
import { CategoryInvariantsServiceImpl } from '../category-invariants/category-invariants.implementation.service.js';
import { CategoryHierarchyServiceImpl } from './category-hierarchy.implementation.service.js';

describe('CategoryHierarchyServiceImpl', () => {
  const hierarchy = new CategoryHierarchyServiceImpl(
    new CategoryInvariantsServiceImpl(),
  );
  const category = (
    categoryId: string,
    name: string,
    parentCategoryId: string | null = null,
    status: CategoryStatus = 'ACTIVE',
  ): Category =>
    Object.freeze({
      categoryId,
      name,
      description: '',
      parentCategoryId,
      status,
    });
  const electronics = category('ELECTRONICS', 'Electronics');
  const computers = category('COMPUTERS', 'Computers', 'ELECTRONICS');
  const laptops = category('LAPTOPS', 'Laptops', 'COMPUTERS');
  const phones = category('PHONES', 'Phones', 'ELECTRONICS');
  const clothing = category('CLOTHING', 'Clothing');
  const furniture = category('FURNITURE', 'Furniture', null, 'ARCHIVED');
  /** Electronics > (Computers > Laptops, Phones); Clothing; Furniture (archived). */
  const catalog: readonly Category[] = Object.freeze([
    electronics,
    computers,
    laptops,
    phones,
    clothing,
    furniture,
  ]);
  const errorWith = (code: CategoryErrorCode) =>
    expect.objectContaining({ code });

  describe('getCategoryPath', () => {
    it('lists the categories from the top level down', () => {
      const path = hierarchy.getCategoryPath(laptops, catalog);
      expect(path).toEqual([electronics, computers, laptops]);
      expect(Object.isFrozen(path)).toBe(true);
    });

    it('is just the category for a top-level category', () => {
      expect(hierarchy.getCategoryPath(furniture, catalog)).toEqual([
        furniture,
      ]);
    });

    it('rejects a category that is not registered', () => {
      expect(() =>
        hierarchy.getCategoryPath(category('TABLETS', 'Tablets'), catalog),
      ).toThrow(errorWith(CategoryErrorCode.CATEGORY_NOT_FOUND));
    });
  });

  describe('getChildCategories', () => {
    it('lists the direct sub-categories only', () => {
      const children = hierarchy.getChildCategories(electronics, catalog);
      expect(children).toEqual([computers, phones]);
      expect(Object.isFrozen(children)).toBe(true);
    });

    it('is empty for a category without sub-categories', () => {
      expect(hierarchy.getChildCategories(laptops, catalog)).toEqual([]);
    });

    it('rejects an invalid category', () => {
      expect(() =>
        hierarchy.getChildCategories({ ...laptops, categoryId: '' }, catalog),
      ).toThrow(errorWith(CategoryErrorCode.INVALID_CATEGORY_ID));
    });
  });
});
