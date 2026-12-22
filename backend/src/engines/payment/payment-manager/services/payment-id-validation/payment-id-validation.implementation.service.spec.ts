import { PaymentState } from '../../../../payment/payment-state/types/payment-state.type.js';
import { PaymentStatus } from '../../../../payment/payment-state/types/payment-status.type.js';
import { SaleStateInvariantsServiceImpl } from '../../../../seles/sale-state/services/sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateCreationServiceImpl } from '../../../../seles/sale-state/services/sale-state-creation/sale-state-creation.implementation.service.js';
import { SaleStateIdentityServiceImpl } from '../../../../seles/sale-state/services/sale-state-identity/sale-state-identity.implementation.service.js';
import { SaleStateTotalsServiceImpl } from '../../../../seles/sale-state/services/sale-state-totals/sale-state-totals.implementation.service.js';
import { SaleStateServiceImpl } from '../../../../seles/sale-state/services/sale-state.implementation.service.js';
import { SalePricingInvariantsServiceImpl } from '../../../../seles/sale-pricing-calculator/services/sale-pricing-invariants/sale-pricing-invariants.implementation.service.js';
import { SalePricingLineTotalServiceImpl } from '../../../../seles/sale-pricing-calculator/services/sale-pricing-line-total/sale-pricing-line-total.implementation.service.js';
import { SalePricingSaleTotalServiceImpl } from '../../../../seles/sale-pricing-calculator/services/sale-pricing-sale-total/sale-pricing-sale-total.implementation.service.js';
import { SalePricingTotalQuantityServiceImpl } from '../../../../seles/sale-pricing-calculator/services/sale-pricing-total-quantity/sale-pricing-total-quantity.implementation.service.js';
import { SalePricingDistinctProductsServiceImpl } from '../../../../seles/sale-pricing-calculator/services/sale-pricing-distinct-products/sale-pricing-distinct-products.implementation.service.js';
import { SalePricingSummaryServiceImpl } from '../../../../seles/sale-pricing-calculator/services/sale-pricing-summary/sale-pricing-summary.implementation.service.js';
import { SalePricingCalculatorServiceImpl } from '../../../../seles/sale-pricing-calculator/services/sale-pricing-calculator.implementation.service.js';
import { CheckoutStateInvariantsServiceImpl } from '../../../../seles/checkout-manager/services/checkout-state-invariants/checkout-state-invariants.implementation.service.js';
import { PaymentStateInvariantsServiceImpl } from '../../../../payment/payment-state/services/payment-state-invariants/payment-state-invariants.implementation.service.js';
import { PaymentStateCreationServiceImpl } from '../../../../payment/payment-state/services/payment-state-creation/payment-state-creation.implementation.service.js';
import { PaymentStateIdentityServiceImpl } from '../../../../payment/payment-state/services/payment-state-identity/payment-state-identity.implementation.service.js';
import { PaymentStateServiceImpl } from '../../../../payment/payment-state/services/payment-state.implementation.service.js';
import { PaymentManagerErrorCode } from '../../types/payment-manager-error-code.enum.js';
import { PaymentManagerInvariantsServiceImpl } from '../payment-manager-invariants/payment-manager-invariants.implementation.service.js';
import { PaymentIdValidationServiceImpl } from '../payment-id-validation/payment-id-validation.implementation.service.js';

describe('PaymentIdValidationServiceImpl', () => {
  // Sale State
  const saleInvariants = new SaleStateInvariantsServiceImpl();
  const saleState = new SaleStateServiceImpl(
    saleInvariants,
    new SaleStateCreationServiceImpl(saleInvariants),
    new SaleStateIdentityServiceImpl(saleInvariants),
    new SaleStateTotalsServiceImpl(saleInvariants),
  );
  // Sale Pricing Calculator
  const pricingInvariants = new SalePricingInvariantsServiceImpl(saleState);
  const salePricing = new SalePricingCalculatorServiceImpl(
    new SalePricingLineTotalServiceImpl(pricingInvariants),
    new SalePricingSaleTotalServiceImpl(pricingInvariants),
    new SalePricingTotalQuantityServiceImpl(pricingInvariants),
    new SalePricingDistinctProductsServiceImpl(pricingInvariants),
    new SalePricingSummaryServiceImpl(pricingInvariants),
  );
  // Payment State
  const paymentStateInvariants = new PaymentStateInvariantsServiceImpl();
  const paymentState = new PaymentStateServiceImpl(
    paymentStateInvariants,
    new PaymentStateCreationServiceImpl(paymentStateInvariants),
    new PaymentStateIdentityServiceImpl(paymentStateInvariants),
  );
  // Payment Manager
  const invariants = new PaymentManagerInvariantsServiceImpl(
    paymentState,
    saleState,
    new CheckoutStateInvariantsServiceImpl(),
    salePricing,
  );
  const paymentIdValidation = new PaymentIdValidationServiceImpl(invariants);

  const errorWith = (code: string) => expect.objectContaining({ code });

  /** A CARD attempt of CHK-001 for 1210; SUCCEEDED ones have it applied. */
  const paymentOf = (
    paymentId: string,
    status: PaymentStatus,
    changes: Partial<PaymentState> = {},
  ): PaymentState => {
    const required = changes.requiredAmount ?? 1210;
    const confirmed = status === 'SUCCEEDED' ? required : 0;
    return Object.freeze({
      paymentId,
      saleId: 'SAL-001',
      checkoutId: 'CHK-001',
      method: 'CARD' as const,
      currency: 'EUR',
      requiredAmount: required,
      receivedAmount: confirmed,
      appliedAmount: confirmed,
      changeAmount: 0,
      status,
      ...changes,
    });
  };
  /** Casts an invalid value past the type checker. */
  const bad = <T>(value: unknown): T => value as T;

  it('accepts an unused id', () => {
    expect(() =>
      paymentIdValidation.assertPaymentIdIsUnique('PAY-003', [
        paymentOf('PAY-001', 'FAILED'),
        paymentOf('PAY-002', 'CANCELLED'),
      ]),
    ).not.toThrow();
  });
  it('accepts any valid id when there are no payments', () => {
    expect(() =>
      paymentIdValidation.assertPaymentIdIsUnique('PAY-001', []),
    ).not.toThrow();
  });
  it('rejects an invalid id before looking at the collection', () => {
    expect(() =>
      paymentIdValidation.assertPaymentIdIsUnique(' ', bad(null)),
    ).toThrow(errorWith(PaymentManagerErrorCode.INVALID_PAYMENT_ID));
  });
  it('rejects an invalid collection', () => {
    expect(() =>
      paymentIdValidation.assertPaymentIdIsUnique('PAY-001', bad(null)),
    ).toThrow(errorWith(PaymentManagerErrorCode.INVALID_PAYMENT_COLLECTION));
  });
  it('rejects a collection with duplicated records', () => {
    expect(() =>
      paymentIdValidation.assertPaymentIdIsUnique('PAY-009', [
        paymentOf('PAY-001', 'FAILED'),
        paymentOf('PAY-001', 'FAILED'),
      ]),
    ).toThrow(errorWith(PaymentManagerErrorCode.DUPLICATE_PAYMENT_RECORD));
  });
  it.each(['FAILED', 'CANCELLED', 'SUCCEEDED', 'PENDING'] as const)(
    'never reuses the id of a %s payment',
    (status) => {
      expect(() =>
        paymentIdValidation.assertPaymentIdIsUnique('PAY-001', [
          paymentOf('PAY-001', status),
        ]),
      ).toThrow(errorWith(PaymentManagerErrorCode.DUPLICATE_PAYMENT_ID));
    },
  );
  it('ids are global: one used by another checkout is taken', () => {
    expect(() =>
      paymentIdValidation.assertPaymentIdIsUnique('PAY-001', [
        paymentOf('PAY-001', 'SUCCEEDED', {
          saleId: 'SAL-002',
          checkoutId: 'CHK-002',
        }),
      ]),
    ).toThrow(errorWith(PaymentManagerErrorCode.DUPLICATE_PAYMENT_ID));
  });
});
