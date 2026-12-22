import {
  Category,
  CategoryErrorCode,
} from '../types/category-manager.types.js';
import { CategoryArchivalServiceImpl } from './category-archival/category-archival.implementation.service.js';
import { CategoryCreationServiceImpl } from './category-creation/category-creation.implementation.service.js';
import { CategoryDetailsUpdateServiceImpl } from './category-details-update/category-details-update.implementation.service.js';
import { CategoryHierarchyServiceImpl } from './category-hierarchy/category-hierarchy.implementation.service.js';
import { CategoryInvariantsServiceImpl } from './category-invariants/category-invariants.implementation.service.js';
import { CategoryManagerServiceImpl } from './category-manager.implementation.service.js';
import { CategoryRelocationServiceImpl } from './category-relocation/category-relocation.implementation.service.js';

describe('CategoryManagerServiceImpl', () => {
  const invariants = new CategoryInvariantsServiceImpl();
  const categoryManager = new CategoryManagerServiceImpl(
    new CategoryCreationServiceImpl(invariants),
    new CategoryDetailsUpdateServiceImpl(invariants),
    new CategoryRelocationServiceImpl(invariants),
    new CategoryArchivalServiceImpl(invariants),
    new CategoryHierarchyServiceImpl(invariants),
  );
  /** Stands in for the caller's storage: replaces a category by id. */
  const save = (catalog: readonly Category[], changed: Category) => [
    ...catalog.filter((c) => c.categoryId !== changed.categoryId),
    changed,
  ];

  it('builds, reorganizes and maintains a category tree', () => {
    let catalog: readonly Category[] = [];
    const add = (categoryId: string, name: string, parent: string | null) => {
      const created = categoryManager.createCategory(
        { categoryId, name, parentCategoryId: parent },
        catalog,
      );
      catalog = [...catalog, created];
      return created;
    };

    const electronics = add('ELECTRONICS', 'Electronics', null);
    add('CLOTHING', 'Clothing', null);
    add('COMPUTERS', 'Computers', 'ELECTRONICS');
    const laptops = add('LAPTOPS', 'Laptops', 'COMPUTERS');
    const smartphones = add('SMARTPHONES', 'Smartphones', 'CLOTHING');

    expect(
      categoryManager.getCategoryPath(laptops, catalog).map((c) => c.name),
    ).toEqual(['Electronics', 'Computers', 'Laptops']);

    // Smartphones was filed under the wrong group: move and rename it.
    const moved = categoryManager.moveCategory(
      smartphones,
      'ELECTRONICS',
      catalog,
    ).category;
    catalog = save(catalog, moved);
    const renamed = categoryManager.updateCategoryDetails(
      moved,
      { name: 'Phones', description: 'Smartphones and accessories' },
      catalog,
    ).category;
    catalog = save(catalog, renamed);
    expect(
      categoryManager
        .getChildCategories(electronics, catalog)
        .map((c) => c.name),
    ).toEqual(['Computers', 'Phones']);

    // Retire Computers: its sub-categories must go first.
    const computers = catalog.find((c) => c.categoryId === 'COMPUTERS')!;
    expect(() => categoryManager.archiveCategory(computers, catalog)).toThrow(
      expect.objectContaining({
        code: CategoryErrorCode.CATEGORY_HAS_ACTIVE_CHILDREN,
      }),
    );
    catalog = save(
      catalog,
      categoryManager.moveCategory(laptops, 'ELECTRONICS', catalog).category,
    );
    const archived = categoryManager.archiveCategory(computers, catalog);
    expect(archived.changedFields).toEqual(['status']);
    catalog = save(catalog, archived.category);

    // Its name is free again under Electronics.
    expect(add('COMPUTERS-2', 'Computers', 'ELECTRONICS').status).toBe(
      'ACTIVE',
    );
  });
});
