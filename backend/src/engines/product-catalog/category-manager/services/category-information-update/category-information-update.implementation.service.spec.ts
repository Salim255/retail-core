import { Category } from '../../types/category.type.js';
import { CategoryErrorCode } from '../../types/category-error-code.enum.js';
import { CategoryStatus } from '../../types/category-status.type.js';
import { CategoryInvariantsServiceImpl } from '../category-invariants/category-invariants.implementation.service.js';
import { CategoryInformationUpdateServiceImpl } from './category-information-update.implementation.service.js';

describe('CategoryInformationUpdateServiceImpl', () => {
  const informationUpdate = new CategoryInformationUpdateServiceImpl(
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

  it('renames a category and keeps everything else', () => {
    const { category: renamed, changedFields } =
      informationUpdate.updateCategoryInformation(
        laptops,
        { name: 'Notebooks' },
        catalog,
      );
    expect(renamed).toEqual({ ...laptops, name: 'Notebooks' });
    expect(changedFields).toEqual(['name']);
    expect(Object.isFrozen(renamed)).toBe(true);
    expect(laptops.name).toBe('Laptops');
  });

  it('changes name and description together', () => {
    const { changedFields } = informationUpdate.updateCategoryInformation(
      phones,
      { name: 'Mobile phones', description: 'Smartphones and accessories' },
      catalog,
    );
    expect(changedFields).toEqual(['name', 'description']);
  });

  it('updates an inactive category too', () => {
    const { category: updated } = informationUpdate.updateCategoryInformation(
      furniture,
      { description: 'Seasonal range' },
      catalog,
    );
    expect(updated).toEqual({ ...furniture, description: 'Seasonal range' });
  });

  it('allows changing only the case of its own name', () => {
    const { category: renamed } = informationUpdate.updateCategoryInformation(
      phones,
      { name: 'PHONES' },
      catalog,
    );
    expect(renamed.name).toBe('PHONES');
  });

  it('reports no change when the values are the same', () => {
    const { changedFields } = informationUpdate.updateCategoryInformation(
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
      status: 'INACTIVE',
    } as never;
    const { category: renamed } = informationUpdate.updateCategoryInformation(
      laptops,
      request,
      catalog,
    );
    expect(renamed).toEqual({ ...laptops, name: 'Notebooks' });
  });

  describe('check order', () => {
    it('checks the request before the category', () => {
      expect(() =>
        informationUpdate.updateCategoryInformation(
          category('TABLETS', 'Tablets'),
          {},
          catalog,
        ),
      ).toThrow(errorWith(CategoryErrorCode.NO_FIELDS_TO_UPDATE));
    });

    it('rejects a category that is not registered', () => {
      expect(() =>
        informationUpdate.updateCategoryInformation(
          category('TABLETS', 'Tablets'),
          { name: 'X' },
          catalog,
        ),
      ).toThrow(errorWith(CategoryErrorCode.CATEGORY_NOT_FOUND));
    });

    it('rejects an invalid new name', () => {
      expect(() =>
        informationUpdate.updateCategoryInformation(
          laptops,
          { name: '  ' },
          catalog,
        ),
      ).toThrow(errorWith(CategoryErrorCode.INVALID_CATEGORY_NAME));
    });

    it('rejects a name taken by a sibling', () => {
      expect(() =>
        informationUpdate.updateCategoryInformation(
          computers,
          { name: 'Phones' },
          catalog,
        ),
      ).toThrow(errorWith(CategoryErrorCode.DUPLICATE_SIBLING_CATEGORY_NAME));
    });
  });
});
