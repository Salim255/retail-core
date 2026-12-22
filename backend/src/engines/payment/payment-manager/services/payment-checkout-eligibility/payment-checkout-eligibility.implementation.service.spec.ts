import { PaymentLifecycleInvariantsServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-invariants/payment-lifecycle-invariants.implementation.service.js';
import { PaymentLifecycleTransitionServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-transition/payment-lifecycle-transition.implementation.service.js';
import { PaymentLifecycleResultValidationServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-result-validation/payment-lifecycle-result-validation.implementation.service.js';
import { PaymentLifecycleProcessingStartServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-processing-start/payment-lifecycle-processing-start.implementation.service.js';
import { PaymentLifecycleSuccessServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-success/payment-lifecycle-success.implementation.service.js';
import { PaymentLifecycleFailureServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-failure/payment-lifecycle-failure.implementation.service.js';
import { PaymentLifecycleUncertaintyServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-uncertainty/payment-lifecycle-uncertainty.implementation.service.js';
import { PaymentLifecycleCancellationServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-cancellation/payment-lifecycle-cancellation.implementation.service.js';
import { PaymentLifecycleEligibilityServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-eligibility/payment-lifecycle-eligibility.implementation.service.js';
import { PaymentLifecycleManagerServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-manager.implementation.service.js';
import { PaymentStateTransitionServiceImpl } from '../../../payment-state/services/payment-state-transition/payment-state-transition.implementation.service.js';
import { PaymentAmountInvariantsServiceImpl } from '../../../payment-amount-validator/services/payment-amount-invariants/payment-amount-invariants.implementation.service.js';
import { PaymentAmountValidationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-validation/payment-amount-validation.implementation.service.js';
import { PaymentAmountSufficiencyServiceImpl } from '../../../payment-amount-validator/services/payment-amount-sufficiency/payment-amount-sufficiency.implementation.service.js';
import { PaymentAmountCashCalculationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-cash-calculation/payment-amount-cash-calculation.implementation.service.js';
import { PaymentAmountCardValidationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-card-validation/payment-amount-card-validation.implementation.service.js';
import { PaymentAmountConsistencyServiceImpl } from '../../../payment-amount-validator/services/payment-amount-consistency/payment-amount-consistency.implementation.service.js';
import { PaymentAmountValidatorServiceImpl } from '../../../payment-amount-validator/services/payment-amount-validator.implementation.service.js';
import { SaleItemState } from '../../../../seles/sale-state/types/sale-item-state.type.js';
import { SaleState } from '../../../../seles/sale-state/types/sale-state.type.js';
import { SaleStatus } from '../../../../seles/sale-state/types/sale-status.type.js';
import { CheckoutState } from '../../../../seles/checkout-manager/types/checkout-state.type.js';
import { SaleStateErrorCode } from '../../../../seles/sale-state/types/sale-state-error-code.enum.js';
import { CheckoutStateErrorCode } from '../../../../seles/checkout-manager/types/checkout-state-error-code.enum.js';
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
import { PaymentCheckoutEligibilityServiceImpl } from '../payment-checkout-eligibility/payment-checkout-eligibility.implementation.service.js';

describe('PaymentCheckoutEligibilityServiceImpl', () => {
  // Payment Amount Validator
  const paymentAmountInvariants = new PaymentAmountInvariantsServiceImpl();
  const paymentAmountValidation = new PaymentAmountValidationServiceImpl(
    paymentAmountInvariants,
  );
  const paymentAmountValidator = new PaymentAmountValidatorServiceImpl(
    paymentAmountValidation,
    new PaymentAmountSufficiencyServiceImpl(
      paymentAmountInvariants,
      paymentAmountValidation,
    ),
    new PaymentAmountCashCalculationServiceImpl(
      paymentAmountInvariants,
      paymentAmountValidation,
    ),
    new PaymentAmountCardValidationServiceImpl(
      paymentAmountInvariants,
      paymentAmountValidation,
    ),
    new PaymentAmountConsistencyServiceImpl(
      paymentAmountInvariants,
      paymentAmountValidation,
    ),
  );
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
  const paymentStateInvariants = new PaymentStateInvariantsServiceImpl(
    paymentAmountValidator,
  );
  const paymentState = new PaymentStateServiceImpl(
    paymentStateInvariants,
    new PaymentStateCreationServiceImpl(paymentStateInvariants),
    new PaymentStateIdentityServiceImpl(paymentStateInvariants),
  );
  // Payment Lifecycle Manager
  const lifecycleInvariants = new PaymentLifecycleInvariantsServiceImpl(
    paymentState,
    paymentAmountValidator,
  );
  const lifecycleTransition = new PaymentLifecycleTransitionServiceImpl(
    lifecycleInvariants,
    new PaymentStateTransitionServiceImpl(paymentStateInvariants),
  );
  const lifecycleResultValidation =
    new PaymentLifecycleResultValidationServiceImpl(lifecycleInvariants);
  const paymentLifecycle = new PaymentLifecycleManagerServiceImpl(
    new PaymentLifecycleProcessingStartServiceImpl(lifecycleTransition),
    new PaymentLifecycleSuccessServiceImpl(
      lifecycleTransition,
      lifecycleResultValidation,
    ),
    new PaymentLifecycleFailureServiceImpl(
      lifecycleTransition,
      lifecycleResultValidation,
    ),
    new PaymentLifecycleUncertaintyServiceImpl(
      lifecycleTransition,
      lifecycleResultValidation,
    ),
    new PaymentLifecycleCancellationServiceImpl(lifecycleTransition),
    new PaymentLifecycleEligibilityServiceImpl(lifecycleInvariants),
  );
  // Payment Manager
  const invariants = new PaymentManagerInvariantsServiceImpl(
    paymentState,
    saleState,
    new CheckoutStateInvariantsServiceImpl(),
    salePricing,
    paymentLifecycle,
  );
  const checkoutEligibility = new PaymentCheckoutEligibilityServiceImpl(
    invariants,
  );

  const errorWith = (code: string) => expect.objectContaining({ code });

  const line = (
    saleItemId: string,
    productId: string,
    quantity: number,
    unitPrice: number,
  ): SaleItemState =>
    Object.freeze({
      saleItemId,
      productId,
      productName: productId,
      sku: `${productId}-SKU`,
      quantity,
      unitPrice,
    });
  /** Milk 2 x 1.50, bread 3 x 1.20, coffee 1 x 5.50 = EUR 12.10. */
  const basket = Object.freeze([
    line('ITEM-1', 'MILK', 2, 1.5),
    line('ITEM-2', 'BREAD', 3, 1.2),
    line('ITEM-3', 'COFFEE', 1, 5.5),
  ]);
  /** SAL-001 at ST-001, PENDING_PAYMENT unless changed. */
  const saleWith = (changes: Partial<SaleState> = {}): SaleState =>
    Object.freeze({
      saleId: 'SAL-001',
      locationId: 'ST-001',
      cashierId: 'CSH-001',
      currency: 'EUR',
      customerId: null,
      status: 'PENDING_PAYMENT' as SaleStatus,
      items: basket,
      ...changes,
    });
  /** CHK-001 for SAL-001, PREPARED, EUR 12.10 (1210), unless changed. */
  const checkoutWith = (changes: Partial<CheckoutState> = {}): CheckoutState =>
    Object.freeze({
      checkoutId: 'CHK-001',
      saleId: 'SAL-001',
      locationId: 'ST-001',
      currency: 'EUR',
      requiredAmount: 1210,
      status: 'PREPARED' as const,
      reservations: Object.freeze([
        Object.freeze({
          reservationId: 'RES-001',
          saleItemId: 'ITEM-1',
          productId: 'MILK',
          locationId: 'ST-001',
          quantity: 2,
        }),
        Object.freeze({
          reservationId: 'RES-002',
          saleItemId: 'ITEM-2',
          productId: 'BREAD',
          locationId: 'ST-001',
          quantity: 3,
        }),
        Object.freeze({
          reservationId: 'RES-003',
          saleItemId: 'ITEM-3',
          productId: 'COFFEE',
          locationId: 'ST-001',
          quantity: 1,
        }),
      ]),
      ...changes,
    });
  const sale = saleWith();
  const checkout = checkoutWith();
  /** Casts an invalid value past the type checker. */
  const bad = <T>(value: unknown): T => value as T;

  it('accepts a PENDING_PAYMENT sale with its PREPARED checkout', () => {
    expect(() =>
      checkoutEligibility.assertCheckoutIsPayable(sale, checkout),
    ).not.toThrow();
  });
  it('rejects an invalid sale', () => {
    expect(() =>
      checkoutEligibility.assertCheckoutIsPayable(
        saleWith({ items: bad(null) }),
        checkout,
      ),
    ).toThrow(errorWith(SaleStateErrorCode.INVALID_SALE_ITEMS));
  });
  it('rejects an invalid checkout', () => {
    expect(() =>
      checkoutEligibility.assertCheckoutIsPayable(
        sale,
        checkoutWith({ requiredAmount: -1 }),
      ),
    ).toThrow(errorWith(CheckoutStateErrorCode.INVALID_REQUIRED_AMOUNT));
  });
  it('rejects a checkout of another sale', () => {
    expect(() =>
      checkoutEligibility.assertCheckoutIsPayable(
        sale,
        checkoutWith({ saleId: 'SAL-002' }),
      ),
    ).toThrow(errorWith(PaymentManagerErrorCode.CHECKOUT_SALE_MISMATCH));
  });
  it.each(['OPEN', 'COMPLETED', 'CANCELLED'] as const)(
    'rejects a %s sale',
    (status) => {
      expect(() =>
        checkoutEligibility.assertCheckoutIsPayable(
          saleWith({ status }),
          checkout,
        ),
      ).toThrow(errorWith(PaymentManagerErrorCode.SALE_NOT_PENDING_PAYMENT));
    },
  );
  it.each(['COMPLETED', 'ABANDONED', 'CANCELLED'] as const)(
    'rejects a %s checkout',
    (status) => {
      expect(() =>
        checkoutEligibility.assertCheckoutIsPayable(
          sale,
          checkoutWith({ status }),
        ),
      ).toThrow(errorWith(PaymentManagerErrorCode.CHECKOUT_NOT_PREPARED));
    },
  );
  it('rejects a zero-total checkout: it needs no payment', () => {
    const freeSale = saleWith({ items: [line('ITEM-1', 'GIFT', 1, 0)] });
    expect(() =>
      checkoutEligibility.assertCheckoutIsPayable(
        freeSale,
        checkoutWith({ requiredAmount: 0 }),
      ),
    ).toThrow(errorWith(PaymentManagerErrorCode.PAYMENT_NOT_REQUIRED));
  });
  it('rejects a checkout amount that differs from the sale total', () => {
    expect(() =>
      checkoutEligibility.assertCheckoutIsPayable(
        sale,
        checkoutWith({ requiredAmount: 1211 }),
      ),
    ).toThrow(errorWith(PaymentManagerErrorCode.CHECKOUT_AMOUNT_MISMATCH));
  });
  it('rejects different sale and checkout currencies', () => {
    expect(() =>
      checkoutEligibility.assertCheckoutIsPayable(
        sale,
        checkoutWith({ currency: 'USD' }),
      ),
    ).toThrow(errorWith(PaymentManagerErrorCode.CURRENCY_MISMATCH));
  });
  it('rejects a currency payments cannot be taken in', () => {
    expect(() =>
      checkoutEligibility.assertCheckoutIsPayable(
        saleWith({ currency: 'USD' }),
        checkoutWith({ currency: 'USD' }),
      ),
    ).toThrow(errorWith(PaymentManagerErrorCode.UNSUPPORTED_PAYMENT_CURRENCY));
  });
  it('checks the state before the amount', () => {
    expect(() =>
      checkoutEligibility.assertCheckoutIsPayable(
        saleWith({ status: 'OPEN' }),
        checkoutWith({ requiredAmount: 1 }),
      ),
    ).toThrow(errorWith(PaymentManagerErrorCode.SALE_NOT_PENDING_PAYMENT));
  });
});
