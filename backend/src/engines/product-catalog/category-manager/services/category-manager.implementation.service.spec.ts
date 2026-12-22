import { Category } from '../types/category.type.js';
import { CategoryErrorCode } from '../types/category-error-code.enum.js';
import { CategoryActivationServiceImpl } from './category-activation/category-activation.implementation.service.js';
import { CategoryAssignmentValidationServiceImpl } from './category-assignment-validation/category-assignment-validation.implementation.service.js';
import { CategoryCreationServiceImpl } from './category-creation/category-creation.implementation.service.js';
import { CategoryDeactivationServiceImpl } from './category-deactivation/category-deactivation.implementation.service.js';
import { CategoryInformationUpdateServiceImpl } from './category-information-update/category-information-update.implementation.service.js';
import { CategoryInvariantsServiceImpl } from './category-invariants/category-invariants.implementation.service.js';
import { CategoryManagerServiceImpl } from './category-manager.implementation.service.js';
import { CategoryRelocationServiceImpl } from './category-relocation/category-relocation.implementation.service.js';

describe('CategoryManagerServiceImpl', () => {
  const invariants = new CategoryInvariantsServiceImpl();
  const categoryManager = new CategoryManagerServiceImpl(
    new CategoryCreationServiceImpl(invariants),
    new CategoryInformationUpdateServiceImpl(invariants),
    new CategoryRelocationServiceImpl(invariants),
    new CategoryActivationServiceImpl(invariants),
    new CategoryDeactivationServiceImpl(invariants),
    new CategoryAssignmentValidationServiceImpl(invariants),
  );
  const errorWith = (code: CategoryErrorCode) =>
    expect.objectContaining({ code });

  it('builds, reorganizes and maintains a category tree', () => {
    let catalog: readonly Category[] = [];
    /** Stands in for the caller's storage. */
    const save = (changed: Category) => {
      catalog = [
        ...catalog.filter((c) => c.categoryId !== changed.categoryId),
        changed,
      ];
      return changed;
    };
    const add = (categoryId: string, name: string, parent: string | null) =>
      save(
        categoryManager.createCategory(
          { categoryId, name, parentCategoryId: parent },
          catalog,
        ),
      );

    add('ELECTRONICS', 'Electronics', null);
    add('CLOTHING', 'Clothing', null);
    const computers = add('COMPUTERS', 'Computers', 'ELECTRONICS');
    const laptops = add('LAPTOPS', 'Laptops', 'COMPUTERS');
    const smartphones = add('SMARTPHONES', 'Smartphones', 'CLOTHING');
    categoryManager.validateCategoryAssignment('LAPTOPS', catalog);

    // Smartphones was filed under the wrong group: move and rename it.
    const moved = save(
      categoryManager.moveCategory(smartphones, 'ELECTRONICS', catalog)
        .category,
    );
    const renamed = save(
      categoryManager.updateCategoryInformation(
        moved,
        { name: 'Phones', description: 'Smartphones and accessories' },
        catalog,
      ).category,
    );
    expect(renamed).toMatchObject({
      name: 'Phones',
      parentCategoryId: 'ELECTRONICS',
    });

    // Stop selling computers: subcategories are disabled first.
    expect(() =>
      categoryManager.deactivateCategory(computers, catalog),
    ).toThrow(errorWith(CategoryErrorCode.CATEGORY_HAS_ACTIVE_CHILDREN));
    const inactiveLaptops = save(
      categoryManager.deactivateCategory(laptops, catalog).category,
    );
    const inactiveComputers = save(
      categoryManager.deactivateCategory(computers, catalog).category,
    );
    expect(() =>
      categoryManager.validateCategoryAssignment('LAPTOPS', catalog),
    ).toThrow(errorWith(CategoryErrorCode.CATEGORY_INACTIVE));

    // Bring them back: parents are enabled first.
    expect(() =>
      categoryManager.activateCategory(inactiveLaptops, catalog),
    ).toThrow(errorWith(CategoryErrorCode.PARENT_CATEGORY_INACTIVE));
    save(categoryManager.activateCategory(inactiveComputers, catalog).category);
    save(categoryManager.activateCategory(inactiveLaptops, catalog).category);
    expect(() =>
      categoryManager.validateCategoryAssignment('LAPTOPS', catalog),
    ).not.toThrow();
  });
});
