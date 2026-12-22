import { Category } from '../../types/category.type.js';
import { CategoryErrorCode } from '../../types/category-error-code.enum.js';
import { CategoryStatus } from '../../types/category-status.type.js';
import { CategoryInvariantsServiceImpl } from '../category-invariants/category-invariants.implementation.service.js';
import { CategoryDeactivationServiceImpl } from './category-deactivation.implementation.service.js';

describe('CategoryDeactivationServiceImpl', () => {
  const deactivation = new CategoryDeactivationServiceImpl(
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
  const furniture = category('FURNITURE', 'Furniture', null, 'INACTIVE');
  const sofas = category('SOFAS', 'Sofas', 'FURNITURE', 'INACTIVE');
  /** Electronics > (Computers > Laptops, Phones); Clothing; Furniture > Sofas (inactive). */
  const catalog: readonly Category[] = Object.freeze([
    electronics,
    computers,
    laptops,
    phones,
    clothing,
    furniture,
    sofas,
  ]);
  const errorWith = (code: CategoryErrorCode) =>
    expect.objectContaining({ code });

  it('deactivates a category without active subcategories', () => {
    const { category: deactivated, changedFields } =
      deactivation.deactivateCategory(laptops, catalog);
    expect(deactivated).toEqual({ ...laptops, status: 'INACTIVE' });
    expect(changedFields).toEqual(['status']);
    expect(Object.isFrozen(deactivated)).toBe(true);
    expect(laptops.status).toBe('ACTIVE');
  });

  it('reports no change for an already inactive category', () => {
    expect(
      deactivation.deactivateCategory(furniture, catalog).changedFields,
    ).toEqual([]);
  });

  it('rejects a category with active subcategories', () => {
    expect(() => deactivation.deactivateCategory(computers, catalog)).toThrow(
      errorWith(CategoryErrorCode.CATEGORY_HAS_ACTIVE_CHILDREN),
    );
  });

  it('rejects a category that is not registered', () => {
    expect(() =>
      deactivation.deactivateCategory(category('TABLETS', 'Tablets'), catalog),
    ).toThrow(errorWith(CategoryErrorCode.CATEGORY_NOT_FOUND));
  });
});
