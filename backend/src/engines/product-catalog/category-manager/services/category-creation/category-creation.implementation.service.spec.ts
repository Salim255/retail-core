import {
  Category,
  CategoryErrorCode,
  CategoryStatus,
} from '../../types/category-manager.types.js';
import { CategoryInvariantsServiceImpl } from '../category-invariants/category-invariants.implementation.service.js';
import { CategoryCreationServiceImpl } from './category-creation.implementation.service.js';

describe('CategoryCreationServiceImpl', () => {
  const creation = new CategoryCreationServiceImpl(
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

  it('creates a frozen ACTIVE top-level category with defaults', () => {
    const created = creation.createCategory(
      { categoryId: 'FURNISHINGS', name: 'Furnishings' },
      catalog,
    );
    expect(created).toEqual({
      categoryId: 'FURNISHINGS',
      name: 'Furnishings',
      description: '',
      parentCategoryId: null,
      status: 'ACTIVE',
    });
    expect(Object.isFrozen(created)).toBe(true);
  });

  it('creates a sub-category under an active parent', () => {
    const created = creation.createCategory(
      {
        categoryId: 'GAMING-LAPTOPS',
        name: 'Gaming laptops',
        description: 'High-performance laptops',
        parentCategoryId: 'LAPTOPS',
      },
      catalog,
    );
    expect(created.parentCategoryId).toBe('LAPTOPS');
    expect(created.description).toBe('High-performance laptops');
  });

  it('never modifies the existing categories', () => {
    const before = [...catalog];
    creation.createCategory({ categoryId: 'NEW', name: 'New' }, catalog);
    expect(catalog).toEqual(before);
  });

  describe('check order', () => {
    it('checks the request first', () => {
      expect(() =>
        creation.createCategory(null as never, null as never),
      ).toThrow(errorWith(CategoryErrorCode.INVALID_REQUEST));
    });

    it('then the collection', () => {
      expect(() =>
        creation.createCategory(
          { categoryId: '', name: '' },
          'not a list' as never,
        ),
      ).toThrow(errorWith(CategoryErrorCode.INVALID_CATEGORY_COLLECTION));
    });

    it('then the fields', () => {
      expect(() =>
        creation.createCategory({ categoryId: 'PHONES', name: '' }, catalog),
      ).toThrow(errorWith(CategoryErrorCode.INVALID_CATEGORY_NAME));
    });

    it('then the id', () => {
      expect(() =>
        creation.createCategory(
          { categoryId: 'PHONES', name: 'Phones', parentCategoryId: 'UNKNOWN' },
          catalog,
        ),
      ).toThrow(errorWith(CategoryErrorCode.DUPLICATE_CATEGORY_ID));
    });

    it('then the parent', () => {
      expect(() =>
        creation.createCategory(
          { categoryId: 'NEW', name: 'Sofas', parentCategoryId: 'FURNITURE' },
          catalog,
        ),
      ).toThrow(errorWith(CategoryErrorCode.PARENT_CATEGORY_ARCHIVED));
    });

    it('then the sibling name', () => {
      expect(() =>
        creation.createCategory(
          {
            categoryId: 'NEW',
            name: 'phones',
            parentCategoryId: 'ELECTRONICS',
          },
          catalog,
        ),
      ).toThrow(errorWith(CategoryErrorCode.DUPLICATE_SIBLING_CATEGORY_NAME));
    });
  });
});
