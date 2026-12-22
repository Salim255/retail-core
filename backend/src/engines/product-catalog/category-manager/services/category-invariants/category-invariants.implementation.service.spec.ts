import {
  CATEGORY_DESCRIPTION_MAX_LENGTH,
  CATEGORY_NAME_MAX_LENGTH,
} from '../../constants/category-manager.constants.js';
import { InvalidCategoryError } from '../../errors/category-manager.errors.js';
import { Category } from '../../types/category.type.js';
import { CategoryErrorCode } from '../../types/category-error-code.enum.js';
import { CategoryStatus } from '../../types/category-status.type.js';
import { CategoryInvariantsServiceImpl } from './category-invariants.implementation.service.js';

describe('CategoryInvariantsServiceImpl', () => {
  const invariants = new CategoryInvariantsServiceImpl();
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

  describe('validateCategory', () => {
    it.each([laptops, furniture])('accepts %o', (valid) => {
      expect(() => invariants.validateCategory(valid)).not.toThrow();
    });

    it('rejects a non-object as INVALID_CATEGORY', () => {
      expect(() => invariants.validateCategory(null as never)).toThrow(
        errorWith(CategoryErrorCode.INVALID_CATEGORY),
      );
    });

    it.each<[Partial<Record<keyof Category, unknown>>, CategoryErrorCode]>([
      [{ categoryId: '  ' }, CategoryErrorCode.INVALID_CATEGORY_ID],
      [{ name: '' }, CategoryErrorCode.INVALID_CATEGORY_NAME],
      [
        { name: 'x'.repeat(CATEGORY_NAME_MAX_LENGTH + 1) },
        CategoryErrorCode.INVALID_CATEGORY_NAME,
      ],
      [{ description: 42 }, CategoryErrorCode.INVALID_CATEGORY_DESCRIPTION],
      [
        { description: 'x'.repeat(CATEGORY_DESCRIPTION_MAX_LENGTH + 1) },
        CategoryErrorCode.INVALID_CATEGORY_DESCRIPTION,
      ],
      [{ parentCategoryId: '' }, CategoryErrorCode.INVALID_PARENT_CATEGORY_ID],
      [
        { parentCategoryId: undefined },
        CategoryErrorCode.INVALID_PARENT_CATEGORY_ID,
      ],
      [{ status: 'ARCHIVED' }, CategoryErrorCode.INVALID_CATEGORY_STATUS],
    ])('rejects %o', (fields, code) => {
      expect(() =>
        invariants.validateCategory({ ...laptops, ...fields } as never),
      ).toThrow(errorWith(code));
    });

    it('checks fields in order', () => {
      const broken = { ...laptops, categoryId: '', name: '' };
      expect(() => invariants.validateCategory(broken)).toThrow(
        errorWith(CategoryErrorCode.INVALID_CATEGORY_ID),
      );
    });

    it('throws InvalidCategoryError', () => {
      expect(() =>
        invariants.validateCategory({ ...laptops, name: '' }),
      ).toThrow(InvalidCategoryError);
    });
  });

  it('rejects a collection that is not a list', () => {
    expect(() => invariants.validateCategoryCollection({} as never)).toThrow(
      errorWith(CategoryErrorCode.INVALID_CATEGORY_COLLECTION),
    );
  });

  describe('validateCategoryInformationUpdate', () => {
    it('accepts a request with a name or description', () => {
      expect(() =>
        invariants.validateCategoryInformationUpdate({ description: '' }),
      ).not.toThrow();
    });

    it('rejects a non-object as INVALID_REQUEST', () => {
      expect(() =>
        invariants.validateCategoryInformationUpdate(null as never),
      ).toThrow(errorWith(CategoryErrorCode.INVALID_REQUEST));
    });

    it('rejects a request without fields as NO_FIELDS_TO_UPDATE', () => {
      const request = { parentCategoryId: 'X' } as never;
      expect(() =>
        invariants.validateCategoryInformationUpdate(request),
      ).toThrow(errorWith(CategoryErrorCode.NO_FIELDS_TO_UPDATE));
    });
  });

  describe('validateCategoryIsRegistered', () => {
    it.each([laptops, furniture])('accepts the registered %o', (known) => {
      expect(() =>
        invariants.validateCategoryIsRegistered(known, catalog),
      ).not.toThrow();
    });

    it('rejects a category that is not registered', () => {
      expect(() =>
        invariants.validateCategoryIsRegistered(
          category('TABLETS', 'Tablets'),
          catalog,
        ),
      ).toThrow(errorWith(CategoryErrorCode.CATEGORY_NOT_FOUND));
    });

    it('checks the collection, then the category, then registration', () => {
      expect(() =>
        invariants.validateCategoryIsRegistered(null as never, null as never),
      ).toThrow(errorWith(CategoryErrorCode.INVALID_CATEGORY_COLLECTION));
      expect(() =>
        invariants.validateCategoryIsRegistered({ ...laptops, name: '' }, []),
      ).toThrow(errorWith(CategoryErrorCode.INVALID_CATEGORY_NAME));
    });
  });

  it('rejects a duplicate id', () => {
    expect(() =>
      invariants.validateCategoryIdIsUnique(category('PHONES', 'X'), catalog),
    ).toThrow(errorWith(CategoryErrorCode.DUPLICATE_CATEGORY_ID));
  });

  describe('validateCategoryPlacement', () => {
    it.each<[string | null]>([[null], ['ELECTRONICS'], ['LAPTOPS']])(
      'accepts an active category under %s',
      (parent) => {
        expect(() =>
          invariants.validateCategoryPlacement(
            category('NEW', 'New', parent),
            catalog,
          ),
        ).not.toThrow();
      },
    );

    it('rejects an unknown parent', () => {
      expect(() =>
        invariants.validateCategoryPlacement(
          category('NEW', 'New', 'UNKNOWN'),
          catalog,
        ),
      ).toThrow(errorWith(CategoryErrorCode.PARENT_CATEGORY_NOT_FOUND));
    });

    it('rejects an active category under an inactive parent', () => {
      expect(() =>
        invariants.validateCategoryPlacement(
          category('NEW', 'New', 'FURNITURE'),
          catalog,
        ),
      ).toThrow(errorWith(CategoryErrorCode.PARENT_CATEGORY_INACTIVE));
    });

    it('accepts an inactive category under an inactive parent', () => {
      expect(() =>
        invariants.validateCategoryPlacement(
          category('NEW', 'New', 'FURNITURE', 'INACTIVE'),
          catalog,
        ),
      ).not.toThrow();
    });

    it.each([
      ['itself', 'COMPUTERS'],
      ['its own subcategory', 'LAPTOPS'],
    ])('rejects placing a category under %s', (_label, parent) => {
      expect(() =>
        invariants.validateCategoryPlacement(
          { ...computers, parentCategoryId: parent },
          catalog,
        ),
      ).toThrow(errorWith(CategoryErrorCode.CATEGORY_CYCLE_NOT_ALLOWED));
    });

    describe('depth', () => {
      const chain = [
        category('L1', 'L1'),
        category('L2', 'L2', 'L1'),
        category('L3', 'L3', 'L2'),
        category('L4', 'L4', 'L3'),
        category('L5', 'L5', 'L4'),
      ];
      const deepCatalog = [...catalog, ...chain];

      it('accepts a category at the deepest level', () => {
        expect(() =>
          invariants.validateCategoryPlacement(
            category('NEW', 'New', 'L4'),
            deepCatalog,
          ),
        ).not.toThrow();
      });

      it('rejects a category below the deepest level', () => {
        expect(() =>
          invariants.validateCategoryPlacement(
            category('NEW', 'New', 'L5'),
            deepCatalog,
          ),
        ).toThrow(errorWith(CategoryErrorCode.MAX_CATEGORY_DEPTH_EXCEEDED));
      });

      it('counts the subcategories that move along', () => {
        expect(() =>
          invariants.validateCategoryPlacement(
            { ...computers, parentCategoryId: 'L4' },
            deepCatalog,
          ),
        ).toThrow(errorWith(CategoryErrorCode.MAX_CATEGORY_DEPTH_EXCEEDED));
      });
    });
  });

  describe('validateCategoryNameIsUniqueAmongSiblings', () => {
    it.each(['Phones', '  PHONES '])(
      'rejects %j next to a sibling named Phones',
      (name) => {
        expect(() =>
          invariants.validateCategoryNameIsUniqueAmongSiblings(
            category('NEW', name, 'ELECTRONICS'),
            catalog,
          ),
        ).toThrow(errorWith(CategoryErrorCode.DUPLICATE_SIBLING_CATEGORY_NAME));
      },
    );

    it('rejects the name of an inactive sibling too', () => {
      expect(() =>
        invariants.validateCategoryNameIsUniqueAmongSiblings(
          category('NEW', 'Furniture'),
          catalog,
        ),
      ).toThrow(errorWith(CategoryErrorCode.DUPLICATE_SIBLING_CATEGORY_NAME));
    });

    it('accepts the same name under another parent', () => {
      expect(() =>
        invariants.validateCategoryNameIsUniqueAmongSiblings(
          category('NEW', 'Phones', 'COMPUTERS'),
          catalog,
        ),
      ).not.toThrow();
    });

    it('does not compare a category with itself', () => {
      expect(() =>
        invariants.validateCategoryNameIsUniqueAmongSiblings(phones, catalog),
      ).not.toThrow();
    });
  });

  describe('validateCategoryCanBeDeactivated', () => {
    it.each([laptops, furniture])(
      'accepts %o, which has no active subcategories',
      (subject) => {
        expect(() =>
          invariants.validateCategoryCanBeDeactivated(subject, catalog),
        ).not.toThrow();
      },
    );

    it('rejects a category with active subcategories', () => {
      expect(() =>
        invariants.validateCategoryCanBeDeactivated(computers, catalog),
      ).toThrow(errorWith(CategoryErrorCode.CATEGORY_HAS_ACTIVE_CHILDREN));
    });
  });

  describe('validateCategoryAcceptsProducts', () => {
    it('accepts an active category', () => {
      expect(() =>
        invariants.validateCategoryAcceptsProducts(laptops),
      ).not.toThrow();
    });

    it('rejects an inactive category', () => {
      expect(() =>
        invariants.validateCategoryAcceptsProducts(furniture),
      ).toThrow(errorWith(CategoryErrorCode.CATEGORY_INACTIVE));
    });
  });
});
