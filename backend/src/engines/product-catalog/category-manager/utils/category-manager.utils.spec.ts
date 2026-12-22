import { Category } from '../types/category.type.js';
import { CategoryStatus } from '../types/category-status.type.js';
import {
  buildCategoryChangeResult,
  collectAncestorIds,
  findChildCategories,
  measureSubtreeHeight,
  normalizeCategoryName,
} from './category-manager.utils.js';

describe('category manager utils', () => {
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
  /** Electronics > (Computers > Laptops, Phones); Clothing; Furniture (inactive). */
  const catalog: readonly Category[] = Object.freeze([
    electronics,
    computers,
    laptops,
    phones,
    clothing,
    furniture,
  ]);

  it('normalizes names for comparison', () => {
    expect(normalizeCategoryName('  LapTops ')).toBe('laptops');
  });

  describe('collectAncestorIds', () => {
    it('walks from the parent up to the top level', () => {
      expect(collectAncestorIds('COMPUTERS', catalog)).toEqual([
        'COMPUTERS',
        'ELECTRONICS',
      ]);
    });

    it('returns nothing for a top-level position', () => {
      expect(collectAncestorIds(null, catalog)).toEqual([]);
    });

    it('stops on a broken collection instead of looping', () => {
      const looped = [category('A', 'A', 'B'), category('B', 'B', 'A')];
      expect(collectAncestorIds('A', looped)).toEqual(['A', 'B']);
    });
  });

  it('finds the direct sub-categories', () => {
    expect(findChildCategories('ELECTRONICS', catalog)).toEqual([
      computers,
      phones,
    ]);
  });

  describe('measureSubtreeHeight', () => {
    it.each([
      ['LAPTOPS', 1],
      ['COMPUTERS', 2],
      ['ELECTRONICS', 3],
      ['UNKNOWN', 1],
    ])('%s spans %i level(s)', (id, height) => {
      expect(measureSubtreeHeight(id, catalog)).toBe(height);
    });

    it('terminates on a broken collection', () => {
      const looped = [category('A', 'A', 'B'), category('B', 'B', 'A')];
      expect(measureSubtreeHeight('A', looped)).toBe(2);
    });
  });

  it('builds a frozen result listing only changed fields', () => {
    const after = { ...laptops, name: 'Notebooks' };
    const result = buildCategoryChangeResult(laptops, after, [
      'name',
      'description',
    ]);
    expect(result).toEqual({ category: after, changedFields: ['name'] });
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.changedFields)).toBe(true);
  });
});
