import { SaleStateCreationServiceImpl } from '../../../sale-state/services/sale-state-creation/sale-state-creation.implementation.service.js';
import { SaleStateIdentityServiceImpl } from '../../../sale-state/services/sale-state-identity/sale-state-identity.implementation.service.js';
import { SaleStateInvariantsServiceImpl } from '../../../sale-state/services/sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateTotalsServiceImpl } from '../../../sale-state/services/sale-state-totals/sale-state-totals.implementation.service.js';
import { SaleStateTransitionServiceImpl } from '../../../sale-state/services/sale-state-transition/sale-state-transition.implementation.service.js';
import { SaleStateServiceImpl } from '../../../sale-state/services/sale-state.implementation.service.js';
import { SaleItemState } from '../../../sale-state/types/sale-item-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleStateErrorCode } from '../../../sale-state/types/sale-state-error-code.enum.js';
import { SaleStatus } from '../../../sale-state/types/sale-status.type.js';
import { SalePricingCalculatorServiceImpl } from '../../../sale-pricing-calculator/services/sale-pricing-calculator.implementation.service.js';
import { SalePricingDistinctProductsServiceImpl } from '../../../sale-pricing-calculator/services/sale-pricing-distinct-products/sale-pricing-distinct-products.implementation.service.js';
import { SalePricingInvariantsServiceImpl } from '../../../sale-pricing-calculator/services/sale-pricing-invariants/sale-pricing-invariants.implementation.service.js';
import { SalePricingLineTotalServiceImpl } from '../../../sale-pricing-calculator/services/sale-pricing-line-total/sale-pricing-line-total.implementation.service.js';
import { SalePricingSaleTotalServiceImpl } from '../../../sale-pricing-calculator/services/sale-pricing-sale-total/sale-pricing-sale-total.implementation.service.js';
import { SalePricingSummaryServiceImpl } from '../../../sale-pricing-calculator/services/sale-pricing-summary/sale-pricing-summary.implementation.service.js';
import { SalePricingTotalQuantityServiceImpl } from '../../../sale-pricing-calculator/services/sale-pricing-total-quantity/sale-pricing-total-quantity.implementation.service.js';
import { SaleLifecycleErrorCode } from '../../types/sale-lifecycle-error-code.enum.js';
import { SaleLifecycleInvariantsServiceImpl } from '../sale-lifecycle-invariants/sale-lifecycle-invariants.implementation.service.js';
import { SaleLifecycleTransitionServiceImpl } from '../sale-lifecycle-transition/sale-lifecycle-transition.implementation.service.js';
import { SaleLifecyclePendingPaymentServiceImpl } from './sale-lifecycle-pending-payment.implementation.service.js';

describe('SaleLifecyclePendingPaymentServiceImpl', () => {
  const saleStateInvariants = new SaleStateInvariantsServiceImpl();
  const saleState = new SaleStateServiceImpl(
    saleStateInvariants,
    new SaleStateCreationServiceImpl(saleStateInvariants),
    new SaleStateIdentityServiceImpl(saleStateInvariants),
    new SaleStateTotalsServiceImpl(saleStateInvariants),
  );
  const invariants = new SaleLifecycleInvariantsServiceImpl(saleState);
  const lifecycleTransition = new SaleLifecycleTransitionServiceImpl(
    invariants,
    new SaleStateTransitionServiceImpl(saleStateInvariants),
  );
  const line = (
    saleItemId: string,
    productName: string,
    quantity: number,
    unitPrice: number,
  ): SaleItemState =>
    Object.freeze({
      saleItemId,
      productId: productName.toUpperCase(),
      productName,
      sku: `${productName.toUpperCase()}-SKU`,
      quantity,
      unitPrice,
    });
  /** SAL-001: milk 2 x 1.50, bread 3 x 1.20, coffee 1 x 5.50 = EUR 12.10. */
  const basket = [
    line('ITEM-1', 'Milk', 2, 1.5),
    line('ITEM-2', 'Bread', 3, 1.2),
    line('ITEM-3', 'Coffee', 1, 5.5),
  ];
  const saleWith = (
    status: SaleStatus,
    items: readonly SaleItemState[] = basket,
  ): SaleState =>
    Object.freeze({
      saleId: 'SAL-001',
      locationId: 'ST-001',
      cashierId: 'CSH-001',
      currency: 'EUR',
      customerId: 'CUS-001',
      status,
      items: Object.freeze([...items]),
    });
  const command = Object.freeze({ saleId: 'SAL-001' });
  const errorWith = (code: SaleLifecycleErrorCode | SaleStateErrorCode) =>
    expect.objectContaining({ code });
  const pendingPayment = new SaleLifecyclePendingPaymentServiceImpl(
    invariants,
    lifecycleTransition,
  );
  const pricingInvariants = new SalePricingInvariantsServiceImpl(saleState);
  const pricing = new SalePricingCalculatorServiceImpl(
    new SalePricingLineTotalServiceImpl(pricingInvariants),
    new SalePricingSaleTotalServiceImpl(pricingInvariants),
    new SalePricingTotalQuantityServiceImpl(pricingInvariants),
    new SalePricingDistinctProductsServiceImpl(pricingInvariants),
    new SalePricingSummaryServiceImpl(pricingInvariants),
  );

  it('moves SAL-001 to checkout: 3 products, 6 units, EUR 12.10 unchanged', () => {
    const before = saleWith('OPEN');
    const after = pendingPayment.markSalePendingPayment(before, command);
    expect(after.status).toBe('PENDING_PAYMENT');
    expect(pricing.calculateSaleSummary(after)).toMatchObject({
      saleId: 'SAL-001',
      status: 'PENDING_PAYMENT',
      distinctProducts: 3,
      totalQuantity: 6,
      totalAmount: 12.1,
    });
    expect(pricing.calculateSaleTotal(after)).toBe(
      pricing.calculateSaleTotal(before),
    );
  });

  it('changes only the status, returns frozen and leaves the input untouched', () => {
    const current = saleWith('OPEN');
    const next = pendingPayment.markSalePendingPayment(current, command);
    expect(next).toEqual({ ...current, status: 'PENDING_PAYMENT' });
    expect(next).not.toBe(current);
    expect(Object.isFrozen(next)).toBe(true);
    expect(Object.isFrozen(next.items)).toBe(true);
    expect(current.status).toBe('OPEN');
  });

  it('keeps the customer association', () => {
    expect(
      pendingPayment.markSalePendingPayment(saleWith('OPEN'), command)
        .customerId,
    ).toBe('CUS-001');
  });

  it('rejects checking out an empty sale', () => {
    expect(() =>
      pendingPayment.markSalePendingPayment(saleWith('OPEN', []), command),
    ).toThrow(errorWith(SaleLifecycleErrorCode.SALE_ITEMS_REQUIRED));
  });

  it('rejects a sale already pending payment (strict policy)', () => {
    expect(() =>
      pendingPayment.markSalePendingPayment(
        saleWith('PENDING_PAYMENT'),
        command,
      ),
    ).toThrow(errorWith(SaleLifecycleErrorCode.SALE_ALREADY_IN_STATUS));
  });

  it.each<SaleStatus>(['COMPLETED', 'CANCELLED'])(
    'rejects a %s sale',
    (status) => {
      expect(() =>
        pendingPayment.markSalePendingPayment(saleWith(status), command),
      ).toThrow(errorWith(SaleLifecycleErrorCode.SALE_IN_TERMINAL_STATUS));
    },
  );

  it('checks the status before the items', () => {
    expect(() =>
      pendingPayment.markSalePendingPayment(saleWith('CANCELLED', []), command),
    ).toThrow(errorWith(SaleLifecycleErrorCode.SALE_IN_TERMINAL_STATUS));
  });

  describe('request and cross-checks', () => {
    it('rejects a missing command', () => {
      expect(() =>
        pendingPayment.markSalePendingPayment(saleWith('OPEN'), null as never),
      ).toThrow(errorWith(SaleLifecycleErrorCode.INVALID_LIFECYCLE_COMMAND));
    });

    it.each(['', ' ', undefined])(
      'rejects the command sale id %p',
      (saleId) => {
        expect(() =>
          pendingPayment.markSalePendingPayment(saleWith('OPEN'), {
            saleId,
          } as never),
        ).toThrow(errorWith(SaleLifecycleErrorCode.INVALID_COMMAND_SALE_ID));
      },
    );

    it('rejects an invalid sale state', () => {
      expect(() =>
        pendingPayment.markSalePendingPayment(
          { ...saleWith('OPEN'), currency: 'euro' },
          command,
        ),
      ).toThrow(errorWith(SaleStateErrorCode.INVALID_CURRENCY));
    });

    it.each(['SAL-002', 'sal-001'])(
      'rejects a command meant for %s',
      (saleId) => {
        expect(() =>
          pendingPayment.markSalePendingPayment(saleWith('OPEN'), { saleId }),
        ).toThrow(errorWith(SaleLifecycleErrorCode.SALE_ID_MISMATCH));
      },
    );
  });
});
