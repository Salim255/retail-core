import { ProductState } from '../../../../product-catalog/product-state/types/product-state.type.js';
import { SaleItemState } from '../../../sale-state/types/sale-item-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleStatus } from '../../../sale-state/types/sale-status.type.js';
import { CheckoutErrorCode } from '../../types/checkout-error-code.enum.js';
import { SaleStateInvariantsServiceImpl } from '../../../sale-state/services/sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateCreationServiceImpl } from '../../../sale-state/services/sale-state-creation/sale-state-creation.implementation.service.js';
import { SaleStateIdentityServiceImpl } from '../../../sale-state/services/sale-state-identity/sale-state-identity.implementation.service.js';
import { SaleStateTotalsServiceImpl } from '../../../sale-state/services/sale-state-totals/sale-state-totals.implementation.service.js';
import { SaleStateTransitionServiceImpl } from '../../../sale-state/services/sale-state-transition/sale-state-transition.implementation.service.js';
import { SaleStateServiceImpl } from '../../../sale-state/services/sale-state.implementation.service.js';
import { SaleLifecycleInvariantsServiceImpl } from '../../../sale-lifecycle-manager/services/sale-lifecycle-invariants/sale-lifecycle-invariants.implementation.service.js';
import { SaleLifecycleTransitionServiceImpl } from '../../../sale-lifecycle-manager/services/sale-lifecycle-transition/sale-lifecycle-transition.implementation.service.js';
import { SaleLifecyclePendingPaymentServiceImpl } from '../../../sale-lifecycle-manager/services/sale-lifecycle-pending-payment/sale-lifecycle-pending-payment.implementation.service.js';
import { SaleLifecycleReopeningServiceImpl } from '../../../sale-lifecycle-manager/services/sale-lifecycle-reopening/sale-lifecycle-reopening.implementation.service.js';
import { SaleLifecycleCompletionServiceImpl } from '../../../sale-lifecycle-manager/services/sale-lifecycle-completion/sale-lifecycle-completion.implementation.service.js';
import { SaleLifecycleCancellationServiceImpl } from '../../../sale-lifecycle-manager/services/sale-lifecycle-cancellation/sale-lifecycle-cancellation.implementation.service.js';
import { SaleLifecycleEligibilityServiceImpl } from '../../../sale-lifecycle-manager/services/sale-lifecycle-eligibility/sale-lifecycle-eligibility.implementation.service.js';
import { SaleLifecycleManagerServiceImpl } from '../../../sale-lifecycle-manager/services/sale-lifecycle-manager.implementation.service.js';
import { ProductStateInvariantsServiceImpl } from '../../../../product-catalog/product-state/services/product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateCreationServiceImpl } from '../../../../product-catalog/product-state/services/product-state-creation/product-state-creation.implementation.service.js';
import { ProductStateIdentityServiceImpl } from '../../../../product-catalog/product-state/services/product-state-identity/product-state-identity.implementation.service.js';
import { ProductStateCapabilitiesServiceImpl } from '../../../../product-catalog/product-state/services/product-state-capabilities/product-state-capabilities.implementation.service.js';
import { ProductStateServiceImpl } from '../../../../product-catalog/product-state/services/product-state.implementation.service.js';
import { StockStateInvariantsServiceImpl } from '../../../../inventory/inventory-stock-state/services/stock-state-invariants/stock-state-invariants.implementation.service.js';
import { StockStateCreationServiceImpl } from '../../../../inventory/inventory-stock-state/services/stock-state-creation/stock-state-creation.implementation.service.js';
import { StockStateDerivedPropertiesServiceImpl } from '../../../../inventory/inventory-stock-state/services/stock-state-derived-properties/stock-state-derived-properties.implementation.service.js';
import { InventoryStockStateServiceImpl } from '../../../../inventory/inventory-stock-state/services/inventory-stock-state.implementation.service.js';
import { AvailableQuantityCalculationServiceImpl } from '../../../../inventory/inventory-availability/services/available-quantity-calculation/available-quantity-calculation.implementation.service.js';
import { RequestedQuantityValidationServiceImpl } from '../../../../inventory/inventory-availability/services/requested-quantity-validation/requested-quantity-validation.implementation.service.js';
import { StockAvailabilityCheckServiceImpl } from '../../../../inventory/inventory-availability/services/stock-availability-check/stock-availability-check.implementation.service.js';
import { InventoryAvailabilityServiceImpl } from '../../../../inventory/inventory-availability/services/inventory-availability.implementation.service.js';
import { CheckoutStateInvariantsServiceImpl } from '../checkout-state-invariants/checkout-state-invariants.implementation.service.js';
import { CheckoutInvariantsServiceImpl } from '../checkout-invariants/checkout-invariants.implementation.service.js';
import { CheckoutProductRevalidationServiceImpl } from './checkout-product-revalidation.implementation.service.js';

describe('CheckoutProductRevalidationServiceImpl', () => {
  // Sale State
  const saleInvariants = new SaleStateInvariantsServiceImpl();
  const saleState = new SaleStateServiceImpl(
    saleInvariants,
    new SaleStateCreationServiceImpl(saleInvariants),
    new SaleStateIdentityServiceImpl(saleInvariants),
    new SaleStateTotalsServiceImpl(saleInvariants),
  );
  // Sale Lifecycle Manager
  const lifecycleInvariants = new SaleLifecycleInvariantsServiceImpl(saleState);
  const lifecycleTransition = new SaleLifecycleTransitionServiceImpl(
    lifecycleInvariants,
    new SaleStateTransitionServiceImpl(saleInvariants),
  );
  const saleLifecycle = new SaleLifecycleManagerServiceImpl(
    new SaleLifecyclePendingPaymentServiceImpl(
      lifecycleInvariants,
      lifecycleTransition,
    ),
    new SaleLifecycleReopeningServiceImpl(lifecycleTransition),
    new SaleLifecycleCompletionServiceImpl(lifecycleTransition),
    new SaleLifecycleCancellationServiceImpl(lifecycleTransition),
    new SaleLifecycleEligibilityServiceImpl(lifecycleInvariants),
  );
  // Product Catalog
  const productInvariants = new ProductStateInvariantsServiceImpl();
  const productState = new ProductStateServiceImpl(
    productInvariants,
    new ProductStateCreationServiceImpl(productInvariants),
    new ProductStateIdentityServiceImpl(productInvariants),
    new ProductStateCapabilitiesServiceImpl(productInvariants),
  );
  // Inventory
  const stockInvariants = new StockStateInvariantsServiceImpl();
  const stockCreation = new StockStateCreationServiceImpl(stockInvariants);
  const stockState = new InventoryStockStateServiceImpl(
    stockInvariants,
    stockCreation,
    new StockStateDerivedPropertiesServiceImpl(stockInvariants),
  );
  const availableQuantity = new AvailableQuantityCalculationServiceImpl(
    stockState,
  );
  const availability = new InventoryAvailabilityServiceImpl(
    availableQuantity,
    new StockAvailabilityCheckServiceImpl(
      new RequestedQuantityValidationServiceImpl(),
      availableQuantity,
    ),
  );
  // Checkout
  const checkoutStateInvariants = new CheckoutStateInvariantsServiceImpl();
  const invariants = new CheckoutInvariantsServiceImpl(
    saleLifecycle,
    checkoutStateInvariants,
    productState,
    stockState,
    availability,
  );
  const productRevalidation = new CheckoutProductRevalidationServiceImpl(
    invariants,
  );

  const product = (
    productId: string,
    name: string,
    sellingPrice: number,
    changes: Partial<ProductState> = {},
  ): ProductState =>
    Object.freeze({
      productId,
      sku: `${productId}-SKU`,
      barcode: null,
      name,
      description: '',
      categoryId: null,
      unitOfMeasure: 'PIECE',
      sellingPrice,
      currency: 'EUR',
      status: 'ACTIVE',
      ...changes,
    });
  const milk = product('MILK', 'Milk', 1.5);
  const bread = product('BREAD', 'Bread', 1.2);
  const coffee = product('COFFEE', 'Coffee', 5.5);
  const products = [milk, bread, coffee];
  const lineOf = (
    saleItemId: string,
    from: ProductState,
    quantity: number,
  ): SaleItemState =>
    Object.freeze({
      saleItemId,
      productId: from.productId,
      productName: from.name,
      sku: from.sku,
      quantity,
      unitPrice: from.sellingPrice,
    });
  /** Milk 2 x 1.50, bread 3 x 1.20, coffee 1 x 5.50 = EUR 12.10. */
  const basket = [
    lineOf('ITEM-1', milk, 2),
    lineOf('ITEM-2', bread, 3),
    lineOf('ITEM-3', coffee, 1),
  ];
  const saleWith = (
    items: readonly SaleItemState[] = basket,
    status: SaleStatus = 'OPEN',
  ): SaleState =>
    Object.freeze({
      saleId: 'SAL-001',
      locationId: 'ST-001',
      cashierId: 'CSH-001',
      currency: 'EUR',
      customerId: null,
      status,
      items: Object.freeze([...items]),
    });
  const sale = saleWith();
  const errorWith = (code: string) => expect.objectContaining({ code });

  it('accepts a sale whose products are all still sellable', () => {
    expect(() =>
      productRevalidation.revalidateProducts(sale, products),
    ).not.toThrow();
  });

  it('ignores products that are not in the sale', () => {
    expect(() =>
      productRevalidation.revalidateProducts(sale, [
        ...products,
        product('TEA', 'Tea', 3, { status: 'ARCHIVED' }),
      ]),
    ).not.toThrow();
  });

  it('keeps the captured price: a catalog price change does not block checkout', () => {
    expect(() =>
      productRevalidation.revalidateProducts(sale, [
        { ...milk, sellingPrice: 1.99 },
        bread,
        coffee,
      ]),
    ).not.toThrow();
  });

  it('rejects a product deactivated since it was added', () => {
    expect(() =>
      productRevalidation.revalidateProducts(sale, [
        milk,
        { ...bread, status: 'INACTIVE' },
        coffee,
      ]),
    ).toThrow(errorWith(CheckoutErrorCode.PRODUCT_NOT_SELLABLE));
  });

  it('rejects a product now priced in another currency', () => {
    expect(() =>
      productRevalidation.revalidateProducts(sale, [
        milk,
        bread,
        { ...coffee, currency: 'USD' },
      ]),
    ).toThrow(errorWith(CheckoutErrorCode.CURRENCY_MISMATCH));
  });

  it('rejects a missing product', () => {
    expect(() =>
      productRevalidation.revalidateProducts(sale, [milk, bread]),
    ).toThrow(errorWith(CheckoutErrorCode.PRODUCT_NOT_PROVIDED));
  });

  it('checks the product list first', () => {
    expect(() =>
      productRevalidation.revalidateProducts(sale, [milk, milk]),
    ).toThrow(errorWith(CheckoutErrorCode.DUPLICATE_PRODUCT));
  });
});
