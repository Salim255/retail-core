import {
  Category,
  CategoryErrorCode,
  CategoryStatus,
} from '../../types/category-manager.types.js';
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

  it('moves a category to the top level', () => {
    const { category: moved } = relocation.moveCategory(
      computers,
      null,
      catalog,
    );
    expect(moved.parentCategoryId).toBeNull();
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
    it('rejects an archived category before checking the parent', () => {
      expect(() =>
        relocation.moveCategory(furniture, 'UNKNOWN', catalog),
      ).toThrow(errorWith(CategoryErrorCode.CATEGORY_ARCHIVED));
    });

    it.each([[''], [undefined], [42]])('rejects the parent id %j', (parent) => {
      expect(() =>
        relocation.moveCategory(laptops, parent as never, catalog),
      ).toThrow(errorWith(CategoryErrorCode.INVALID_PARENT_CATEGORY_ID));
    });

    it.each<[string, CategoryErrorCode]>([
      ['UNKNOWN', CategoryErrorCode.PARENT_CATEGORY_NOT_FOUND],
      ['FURNITURE', CategoryErrorCode.PARENT_CATEGORY_ARCHIVED],
      ['COMPUTERS', CategoryErrorCode.CATEGORY_CYCLE_NOT_ALLOWED],
      ['LAPTOPS', CategoryErrorCode.CATEGORY_CYCLE_NOT_ALLOWED],
    ])('rejects moving Computers under %s', (parent, code) => {
      expect(() => relocation.moveCategory(computers, parent, catalog)).toThrow(
        errorWith(code),
      );
    });

    it('rejects a name taken by an active sibling at the destination', () => {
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
