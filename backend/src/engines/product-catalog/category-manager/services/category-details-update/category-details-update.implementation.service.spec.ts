import {
  Category,
  CategoryErrorCode,
  CategoryStatus,
} from '../../types/category-manager.types.js';
import { CategoryInvariantsServiceImpl } from '../category-invariants/category-invariants.implementation.service.js';
import { CategoryDetailsUpdateServiceImpl } from './category-details-update.implementation.service.js';

describe('CategoryDetailsUpdateServiceImpl', () => {
  const detailsUpdate = new CategoryDetailsUpdateServiceImpl(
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

  it('renames a category and keeps everything else', () => {
    const { category: renamed, changedFields } =
      detailsUpdate.updateCategoryDetails(
        laptops,
        { name: 'Notebooks' },
        catalog,
      );
    expect(renamed).toEqual({ ...laptops, name: 'Notebooks' });
    expect(changedFields).toEqual(['name']);
    expect(Object.isFrozen(renamed)).toBe(true);
    expect(laptops.name).toBe('Laptops');
  });

  it('changes the description', () => {
    const { changedFields } = detailsUpdate.updateCategoryDetails(
      phones,
      { description: 'Smartphones and accessories' },
      catalog,
    );
    expect(changedFields).toEqual(['description']);
  });

  it('allows changing only the case of its own name', () => {
    const { category: renamed } = detailsUpdate.updateCategoryDetails(
      phones,
      { name: 'PHONES' },
      catalog,
    );
    expect(renamed.name).toBe('PHONES');
  });

  it('reports no change when the values are the same', () => {
    const { changedFields } = detailsUpdate.updateCategoryDetails(
      phones,
      { name: 'Phones' },
      catalog,
    );
    expect(changedFields).toEqual([]);
  });

  it('never changes fields outside its scope', () => {
    const request = {
      name: 'Notebooks',
      parentCategoryId: null,
      status: 'ARCHIVED',
    } as never;
    const { category: renamed } = detailsUpdate.updateCategoryDetails(
      laptops,
      request,
      catalog,
    );
    expect(renamed).toEqual({ ...laptops, name: 'Notebooks' });
  });

  describe('check order', () => {
    it('checks the request before the category', () => {
      expect(() =>
        detailsUpdate.updateCategoryDetails(furniture, {}, catalog),
      ).toThrow(errorWith(CategoryErrorCode.NO_FIELDS_TO_UPDATE));
    });

    it('rejects an archived category', () => {
      expect(() =>
        detailsUpdate.updateCategoryDetails(furniture, { name: 'X' }, catalog),
      ).toThrow(errorWith(CategoryErrorCode.CATEGORY_ARCHIVED));
    });

    it('rejects an invalid new name', () => {
      expect(() =>
        detailsUpdate.updateCategoryDetails(laptops, { name: '  ' }, catalog),
      ).toThrow(errorWith(CategoryErrorCode.INVALID_CATEGORY_NAME));
    });

    it('rejects a name taken by an active sibling', () => {
      expect(() =>
        detailsUpdate.updateCategoryDetails(
          computers,
          { name: 'Phones' },
          catalog,
        ),
      ).toThrow(errorWith(CategoryErrorCode.DUPLICATE_SIBLING_CATEGORY_NAME));
    });
  });
});
