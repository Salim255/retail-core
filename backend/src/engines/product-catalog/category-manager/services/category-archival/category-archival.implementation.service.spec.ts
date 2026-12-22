import {
  Category,
  CategoryErrorCode,
  CategoryStatus,
} from '../../types/category-manager.types.js';
import { CategoryInvariantsServiceImpl } from '../category-invariants/category-invariants.implementation.service.js';
import { CategoryArchivalServiceImpl } from './category-archival.implementation.service.js';

describe('CategoryArchivalServiceImpl', () => {
  const archival = new CategoryArchivalServiceImpl(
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

  it('archives a category without active sub-categories', () => {
    const { category: archived, changedFields } = archival.archiveCategory(
      laptops,
      catalog,
    );
    expect(archived).toEqual({ ...laptops, status: 'ARCHIVED' });
    expect(changedFields).toEqual(['status']);
    expect(Object.isFrozen(archived)).toBe(true);
    expect(laptops.status).toBe('ACTIVE');
  });

  it('rejects an already archived category', () => {
    expect(() => archival.archiveCategory(furniture, catalog)).toThrow(
      errorWith(CategoryErrorCode.CATEGORY_ARCHIVED),
    );
  });

  it('rejects a category that is not registered', () => {
    expect(() =>
      archival.archiveCategory(category('TABLETS', 'Tablets'), catalog),
    ).toThrow(errorWith(CategoryErrorCode.CATEGORY_NOT_FOUND));
  });

  it('rejects a category with active sub-categories', () => {
    expect(() => archival.archiveCategory(computers, catalog)).toThrow(
      errorWith(CategoryErrorCode.CATEGORY_HAS_ACTIVE_CHILDREN),
    );
  });
});
