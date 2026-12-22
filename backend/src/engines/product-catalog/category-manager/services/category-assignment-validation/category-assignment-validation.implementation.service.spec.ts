import { Category } from '../../types/category.type.js';
import { CategoryErrorCode } from '../../types/category-error-code.enum.js';
import { CategoryStatus } from '../../types/category-status.type.js';
import { CategoryInvariantsServiceImpl } from '../category-invariants/category-invariants.implementation.service.js';
import { CategoryAssignmentValidationServiceImpl } from './category-assignment-validation.implementation.service.js';

describe('CategoryAssignmentValidationServiceImpl', () => {
  const assignmentValidation = new CategoryAssignmentValidationServiceImpl(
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

  it.each(['ELECTRONICS', 'COMPUTERS', 'LAPTOPS', 'CLOTHING'])(
    'allows assigning a product to the active %s',
    (categoryId) => {
      expect(() =>
        assignmentValidation.validateCategoryAssignment(categoryId, catalog),
      ).not.toThrow();
    },
  );

  it.each(['FURNITURE', 'SOFAS'])(
    'rejects assigning a product to the inactive %s',
    (categoryId) => {
      expect(() =>
        assignmentValidation.validateCategoryAssignment(categoryId, catalog),
      ).toThrow(errorWith(CategoryErrorCode.CATEGORY_INACTIVE));
    },
  );

  it('rejects an unknown category', () => {
    expect(() =>
      assignmentValidation.validateCategoryAssignment('TABLETS', catalog),
    ).toThrow(errorWith(CategoryErrorCode.CATEGORY_NOT_FOUND));
  });

  it.each([['   '], [null], [42]])('rejects the category id %j', (id) => {
    expect(() =>
      assignmentValidation.validateCategoryAssignment(id as never, catalog),
    ).toThrow(errorWith(CategoryErrorCode.INVALID_CATEGORY_ID));
  });

  it('checks the collection first', () => {
    expect(() =>
      assignmentValidation.validateCategoryAssignment('', null as never),
    ).toThrow(errorWith(CategoryErrorCode.INVALID_CATEGORY_COLLECTION));
  });

  it('rejects a stored category that is itself invalid', () => {
    const broken = { ...laptops, categoryId: 'BROKEN', name: '' };
    expect(() =>
      assignmentValidation.validateCategoryAssignment('BROKEN', [
        ...catalog,
        broken,
      ]),
    ).toThrow(errorWith(CategoryErrorCode.INVALID_CATEGORY_NAME));
  });
});
