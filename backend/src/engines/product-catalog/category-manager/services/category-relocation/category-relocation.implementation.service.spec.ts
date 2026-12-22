import { Category } from '../../types/category.type.js';
import { CategoryErrorCode } from '../../types/category-error-code.enum.js';
import { CategoryStatus } from '../../types/category-status.type.js';
import { CategoryInvariantsServiceImpl } from '../category-invariants/category-invariants.implementation.service.js';
import { CategoryRelocationServiceImpl } from './category-relocation.implementation.service.js';

describe('CategoryRelocationServiceImpl', () => {
  const relocation = new CategoryRelocationServiceImpl(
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

  it('moves a category under another parent', () => {
    const { category: moved, changedFields } = relocation.moveCategory(
      laptops,
      'ELECTRONICS',
      catalog,
    );
    expect(moved).toEqual({ ...laptops, parentCategoryId: 'ELECTRONICS' });
    expect(changedFields).toEqual(['parentCategoryId']);
    expect(Object.isFrozen(moved)).toBe(true);
  });

  it('moves a category to the root level', () => {
    const { category: moved } = relocation.moveCategory(
      computers,
      null,
      catalog,
    );
    expect(moved.parentCategoryId).toBeNull();
  });

  it('moves an inactive category under an inactive parent', () => {
    const lamps = category('LAMPS', 'Lamps', null, 'INACTIVE');
    const { category: moved } = relocation.moveCategory(lamps, 'FURNITURE', [
      ...catalog,
      lamps,
    ]);
    expect(moved.parentCategoryId).toBe('FURNITURE');
  });

  it('reports no change when it is already there', () => {
    const { changedFields } = relocation.moveCategory(
      laptops,
      'COMPUTERS',
      catalog,
    );
    expect(changedFields).toEqual([]);
  });

  describe('check order', () => {
    it('rejects a category that is not registered before checking the parent', () => {
      expect(() =>
        relocation.moveCategory(category('TABLETS', 'Tablets'), '', catalog),
      ).toThrow(errorWith(CategoryErrorCode.CATEGORY_NOT_FOUND));
    });

    it.each([[''], [undefined], [42]])('rejects the parent id %j', (parent) => {
      expect(() =>
        relocation.moveCategory(laptops, parent as never, catalog),
      ).toThrow(errorWith(CategoryErrorCode.INVALID_PARENT_CATEGORY_ID));
    });

    it.each<[string, CategoryErrorCode]>([
      ['UNKNOWN', CategoryErrorCode.PARENT_CATEGORY_NOT_FOUND],
      ['FURNITURE', CategoryErrorCode.PARENT_CATEGORY_INACTIVE],
      ['COMPUTERS', CategoryErrorCode.CATEGORY_CYCLE_NOT_ALLOWED],
      ['LAPTOPS', CategoryErrorCode.CATEGORY_CYCLE_NOT_ALLOWED],
    ])('rejects moving Computers under %s', (parent, code) => {
      expect(() => relocation.moveCategory(computers, parent, catalog)).toThrow(
        errorWith(code),
      );
    });

    it('rejects a name taken by a sibling at the destination', () => {
      const otherPhones = category('MOBILE', 'Phones', 'CLOTHING');
      expect(() =>
        relocation.moveCategory(otherPhones, 'ELECTRONICS', [
          ...catalog,
          otherPhones,
        ]),
      ).toThrow(errorWith(CategoryErrorCode.DUPLICATE_SIBLING_CATEGORY_NAME));
    });
  });
});
