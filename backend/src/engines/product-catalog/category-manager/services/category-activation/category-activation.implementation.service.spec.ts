import { Category } from '../../types/category.type.js';
import { CategoryErrorCode } from '../../types/category-error-code.enum.js';
import { CategoryStatus } from '../../types/category-status.type.js';
import { CategoryInvariantsServiceImpl } from '../category-invariants/category-invariants.implementation.service.js';
import { CategoryActivationServiceImpl } from './category-activation.implementation.service.js';

describe('CategoryActivationServiceImpl', () => {
  const activation = new CategoryActivationServiceImpl(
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

  it('activates an inactive root category', () => {
    const { category: activated, changedFields } = activation.activateCategory(
      furniture,
      catalog,
    );
    expect(activated).toEqual({ ...furniture, status: 'ACTIVE' });
    expect(changedFields).toEqual(['status']);
    expect(Object.isFrozen(activated)).toBe(true);
    expect(furniture.status).toBe('INACTIVE');
  });

  it('leaves the subcategories as they are', () => {
    activation.activateCategory(furniture, catalog);
    expect(sofas.status).toBe('INACTIVE');
  });

  it('activates a subcategory once its parent is active', () => {
    const activeFurniture = { ...furniture, status: 'ACTIVE' as const };
    const { category: activated } = activation.activateCategory(sofas, [
      ...catalog.filter((c) => c !== furniture),
      activeFurniture,
    ]);
    expect(activated.status).toBe('ACTIVE');
  });

  it('reports no change for an already active category', () => {
    expect(activation.activateCategory(laptops, catalog).changedFields).toEqual(
      [],
    );
  });

  it('rejects a subcategory whose parent is inactive', () => {
    expect(() => activation.activateCategory(sofas, catalog)).toThrow(
      errorWith(CategoryErrorCode.PARENT_CATEGORY_INACTIVE),
    );
  });

  it('rejects a category that is not registered', () => {
    expect(() =>
      activation.activateCategory(category('TABLETS', 'Tablets'), catalog),
    ).toThrow(errorWith(CategoryErrorCode.CATEGORY_NOT_FOUND));
  });
});
