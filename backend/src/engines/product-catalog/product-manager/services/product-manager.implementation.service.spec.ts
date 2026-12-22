import { ProductStateCapabilitiesServiceImpl } from '../../product-state/services/product-state-capabilities/product-state-capabilities.implementation.service.js';
import { ProductStateCreationServiceImpl } from '../../product-state/services/product-state-creation/product-state-creation.implementation.service.js';
import { ProductStateIdentityServiceImpl } from '../../product-state/services/product-state-identity/product-state-identity.implementation.service.js';
import { ProductStateInvariantsServiceImpl } from '../../product-state/services/product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateTransitionServiceImpl } from '../../product-state/services/product-state-transition/product-state-transition.implementation.service.js';
import { ProductStateServiceImpl } from '../../product-state/services/product-state.implementation.service.js';
import { ProductStateErrorCode } from '../../product-state/types/product-state.types.js';
import { ProductChangeErrorCode } from '../types/product-manager.types.js';
import { ProductCategoryAssignmentServiceImpl } from './product-category-assignment/product-category-assignment.implementation.service.js';
import { ProductChangeInvariantsServiceImpl } from './product-change-invariants/product-change-invariants.implementation.service.js';
import { ProductCreationServiceImpl } from './product-creation/product-creation.implementation.service.js';
import { ProductDetailsUpdateServiceImpl } from './product-details-update/product-details-update.implementation.service.js';
import { ProductIdentifiersUpdateServiceImpl } from './product-identifiers-update/product-identifiers-update.implementation.service.js';
import { ProductManagerServiceImpl } from './product-manager.implementation.service.js';

describe('ProductManagerServiceImpl', () => {
  const stateInvariants = new ProductStateInvariantsServiceImpl();
  const productState = new ProductStateServiceImpl(
    stateInvariants,
    new ProductStateCreationServiceImpl(stateInvariants),
    new ProductStateIdentityServiceImpl(stateInvariants),
    new ProductStateCapabilitiesServiceImpl(stateInvariants),
  );
  const transition = new ProductStateTransitionServiceImpl(stateInvariants);
  const changeInvariants = new ProductChangeInvariantsServiceImpl(productState);
  const productManager = new ProductManagerServiceImpl(
    new ProductCreationServiceImpl(productState),
    new ProductDetailsUpdateServiceImpl(changeInvariants, transition),
    new ProductCategoryAssignmentServiceImpl(changeInvariants, transition),
    new ProductIdentifiersUpdateServiceImpl(changeInvariants, transition),
  );
  const errorWith = (code: ProductChangeErrorCode | ProductStateErrorCode) =>
    expect.objectContaining({ code });

  it('manages a product from creation to archive', () => {
    const draft = productManager.createProduct({
      productId: 'PRODUCT-1',
      sku: 'LAPTOP-15',
      name: 'Laptop 15',
      sellingPrice: 1299.99,
      currency: 'EUR',
    });
    expect(draft.status).toBe('DRAFT');

    const renamed = productManager.updateProductDetails(draft, {
      name: 'Laptop 15 Pro',
      description: 'Lightweight 15-inch laptop',
    }).state;
    const categorized = productManager.assignProductCategory(
      renamed,
      'LAPTOPS',
    ).state;
    const coded = productManager.updateProductIdentifiers(categorized, {
      sku: 'LAPTOP-15-PRO',
      barcode: '4006381333931',
    }).state;

    const active = transition.transitionProductState(coded, {
      ...coded,
      status: 'ACTIVE',
    });
    expect(() =>
      productManager.updateProductIdentifiers(active, { sku: 'LAPTOP-15' }),
    ).toThrow(errorWith(ProductStateErrorCode.SKU_CHANGE_NOT_ALLOWED));
    const described = productManager.updateProductDetails(active, {
      description: 'Lightweight 15-inch laptop, 2026 edition',
    });
    expect(described.changedFields).toEqual(['description']);
    const recategorized = productManager.assignProductCategory(
      described.state,
      'BUSINESS-LAPTOPS',
    );
    expect(recategorized.state.categoryId).toBe('BUSINESS-LAPTOPS');
    expect(
      productManager.assignProductCategory(active, null).state.categoryId,
    ).toBeNull();
    expect(described.state).toMatchObject({
      productId: 'PRODUCT-1',
      sku: 'LAPTOP-15-PRO',
      barcode: '4006381333931',
      name: 'Laptop 15 Pro',
      categoryId: 'LAPTOPS',
      status: 'ACTIVE',
    });

    const archived = transition.transitionProductState(described.state, {
      ...described.state,
      status: 'ARCHIVED',
    });
    expect(() =>
      productManager.updateProductDetails(archived, { name: 'Laptop' }),
    ).toThrow(errorWith(ProductChangeErrorCode.PRODUCT_ARCHIVED));
  });
});
