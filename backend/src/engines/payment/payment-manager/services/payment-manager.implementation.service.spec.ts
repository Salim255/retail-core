import { PaymentLifecycleInvariantsServiceImpl } from '../../payment-lifecycle-manager/services/payment-lifecycle-invariants/payment-lifecycle-invariants.implementation.service.js';
import { PaymentLifecycleTransitionServiceImpl } from '../../payment-lifecycle-manager/services/payment-lifecycle-transition/payment-lifecycle-transition.implementation.service.js';
import { PaymentLifecycleResultValidationServiceImpl } from '../../payment-lifecycle-manager/services/payment-lifecycle-result-validation/payment-lifecycle-result-validation.implementation.service.js';
import { PaymentLifecycleProcessingStartServiceImpl } from '../../payment-lifecycle-manager/services/payment-lifecycle-processing-start/payment-lifecycle-processing-start.implementation.service.js';
import { PaymentLifecycleSuccessServiceImpl } from '../../payment-lifecycle-manager/services/payment-lifecycle-success/payment-lifecycle-success.implementation.service.js';
import { PaymentLifecycleFailureServiceImpl } from '../../payment-lifecycle-manager/services/payment-lifecycle-failure/payment-lifecycle-failure.implementation.service.js';
import { PaymentLifecycleUncertaintyServiceImpl } from '../../payment-lifecycle-manager/services/payment-lifecycle-uncertainty/payment-lifecycle-uncertainty.implementation.service.js';
import { PaymentLifecycleCancellationServiceImpl } from '../../payment-lifecycle-manager/services/payment-lifecycle-cancellation/payment-lifecycle-cancellation.implementation.service.js';
import { PaymentLifecycleEligibilityServiceImpl } from '../../payment-lifecycle-manager/services/payment-lifecycle-eligibility/payment-lifecycle-eligibility.implementation.service.js';
import { PaymentLifecycleManagerServiceImpl } from '../../payment-lifecycle-manager/services/payment-lifecycle-manager.implementation.service.js';
import { PaymentStateTransitionServiceImpl } from '../../payment-state/services/payment-state-transition/payment-state-transition.implementation.service.js';
import { PaymentAmountInvariantsServiceImpl } from '../../payment-amount-validator/services/payment-amount-invariants/payment-amount-invariants.implementation.service.js';
import { PaymentAmountValidationServiceImpl } from '../../payment-amount-validator/services/payment-amount-validation/payment-amount-validation.implementation.service.js';
import { PaymentAmountSufficiencyServiceImpl } from '../../payment-amount-validator/services/payment-amount-sufficiency/payment-amount-sufficiency.implementation.service.js';
import { PaymentAmountCashCalculationServiceImpl } from '../../payment-amount-validator/services/payment-amount-cash-calculation/payment-amount-cash-calculation.implementation.service.js';
import { PaymentAmountCardValidationServiceImpl } from '../../payment-amount-validator/services/payment-amount-card-validation/payment-amount-card-validation.implementation.service.js';
import { PaymentAmountConsistencyServiceImpl } from '../../payment-amount-validator/services/payment-amount-consistency/payment-amount-consistency.implementation.service.js';
import { PaymentAmountValidatorServiceImpl } from '../../payment-amount-validator/services/payment-amount-validator.implementation.service.js';
import { SaleItemState } from '../../../seles/sale-state/types/sale-item-state.type.js';
import { SaleState } from '../../../seles/sale-state/types/sale-state.type.js';
import { SaleStatus } from '../../../seles/sale-state/types/sale-status.type.js';
import { CheckoutState } from '../../../seles/checkout-manager/types/checkout-state.type.js';
import { PaymentState } from '../../../payment/payment-state/types/payment-state.type.js';
import { PaymentStatus } from '../../../payment/payment-state/types/payment-status.type.js';
import { SaleStateInvariantsServiceImpl } from '../../../seles/sale-state/services/sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateCreationServiceImpl } from '../../../seles/sale-state/services/sale-state-creation/sale-state-creation.implementation.service.js';
import { SaleStateIdentityServiceImpl } from '../../../seles/sale-state/services/sale-state-identity/sale-state-identity.implementation.service.js';
import { SaleStateTotalsServiceImpl } from '../../../seles/sale-state/services/sale-state-totals/sale-state-totals.implementation.service.js';
import { SaleStateServiceImpl } from '../../../seles/sale-state/services/sale-state.implementation.service.js';
import { SalePricingInvariantsServiceImpl } from '../../../seles/sale-pricing-calculator/services/sale-pricing-invariants/sale-pricing-invariants.implementation.service.js';
import { SalePricingLineTotalServiceImpl } from '../../../seles/sale-pricing-calculator/services/sale-pricing-line-total/sale-pricing-line-total.implementation.service.js';
import { SalePricingSaleTotalServiceImpl } from '../../../seles/sale-pricing-calculator/services/sale-pricing-sale-total/sale-pricing-sale-total.implementation.service.js';
import { SalePricingTotalQuantityServiceImpl } from '../../../seles/sale-pricing-calculator/services/sale-pricing-total-quantity/sale-pricing-total-quantity.implementation.service.js';
import { SalePricingDistinctProductsServiceImpl } from '../../../seles/sale-pricing-calculator/services/sale-pricing-distinct-products/sale-pricing-distinct-products.implementation.service.js';
import { SalePricingSummaryServiceImpl } from '../../../seles/sale-pricing-calculator/services/sale-pricing-summary/sale-pricing-summary.implementation.service.js';
import { SalePricingCalculatorServiceImpl } from '../../../seles/sale-pricing-calculator/services/sale-pricing-calculator.implementation.service.js';
import { CheckoutStateInvariantsServiceImpl } from '../../../seles/checkout-manager/services/checkout-state-invariants/checkout-state-invariants.implementation.service.js';
import { PaymentStateInvariantsServiceImpl } from '../../../payment/payment-state/services/payment-state-invariants/payment-state-invariants.implementation.service.js';
import { PaymentStateCreationServiceImpl } from '../../../payment/payment-state/services/payment-state-creation/payment-state-creation.implementation.service.js';
import { PaymentStateIdentityServiceImpl } from '../../../payment/payment-state/services/payment-state-identity/payment-state-identity.implementation.service.js';
import { PaymentStateServiceImpl } from '../../../payment/payment-state/services/payment-state.implementation.service.js';
import { CreatePaymentCommand } from '../types/create-payment-command.type.js';
import { PaymentManagerErrorCode } from '../types/payment-manager-error-code.enum.js';
import { PaymentManagerInvariantsServiceImpl } from './payment-manager-invariants/payment-manager-invariants.implementation.service.js';
import { PaymentIdValidationServiceImpl } from './payment-id-validation/payment-id-validation.implementation.service.js';
import { PaymentCheckoutEligibilityServiceImpl } from './payment-checkout-eligibility/payment-checkout-eligibility.implementation.service.js';
import { PaymentAttemptValidationServiceImpl } from './payment-attempt-validation/payment-attempt-validation.implementation.service.js';
import { PaymentRetrievalServiceImpl } from './payment-retrieval/payment-retrieval.implementation.service.js';
import { PaymentCreationServiceImpl } from './payment-creation/payment-creation.implementation.service.js';
import { PaymentManagerServiceImpl } from './payment-manager.implementation.service.js';

describe('PaymentManagerServiceImpl', () => {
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
  const paymentIdValidation = new PaymentIdValidationServiceImpl(invariants);
  const checkoutEligibility = new PaymentCheckoutEligibilityServiceImpl(
    invariants,
  );
  const attemptValidation = new PaymentAttemptValidationServiceImpl(invariants);
  const retrieval = new PaymentRetrievalServiceImpl(invariants);
  const creation = new PaymentCreationServiceImpl(
    invariants,
    checkoutEligibility,
    paymentIdValidation,
    attemptValidation,
    paymentState,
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
  const command = (
    changes: Partial<CreatePaymentCommand> = {},
  ): CreatePaymentCommand =>
    Object.freeze({
      paymentId: 'PAY-001',
      saleId: 'SAL-001',
      checkoutId: 'CHK-001',
      method: 'CASH' as const,
      ...changes,
    });

  const manager = new PaymentManagerServiceImpl(
    creation,
    retrieval,
    checkoutEligibility,
    attemptValidation,
  );

  it('card declined, then cash: two attempts, the first preserved', () => {
    const card = manager.createPayment(
      command({ method: 'CARD' }),
      sale,
      checkout,
      [],
    );
    const declined: PaymentState = Object.freeze({
      ...card,
      status: 'FAILED' as const,
    });
    const history = Object.freeze([declined]);

    const cash = manager.createPayment(
      command({ paymentId: 'PAY-002' }),
      sale,
      checkout,
      history,
    );
    const payments = Object.freeze([declined, cash]);

    expect(cash).toMatchObject({
      paymentId: 'PAY-002',
      method: 'CASH',
      status: 'PENDING',
      requiredAmount: 1210,
    });
    expect(manager.getCheckoutPayments('CHK-001', payments)).toEqual([
      declined,
      cash,
    ]);
    expect(manager.findPaymentById('PAY-001', payments)).toBe(declined);
    expect(
      manager.findSuccessfulCheckoutPayment('CHK-001', payments),
    ).toBeUndefined();
  });

  it('finds the successful payment of a paid checkout and refuses another attempt', () => {
    const paid = paymentOf('PAY-001', 'SUCCEEDED');
    expect(manager.findSuccessfulCheckoutPayment('CHK-001', [paid])).toBe(paid);
    expect(() =>
      manager.createPayment(command({ paymentId: 'PAY-002' }), sale, checkout, [
        paid,
      ]),
    ).toThrow(errorWith(PaymentManagerErrorCode.CHECKOUT_ALREADY_PAID));
  });

  it('refuses a second attempt while the first is uncertain', () => {
    expect(() =>
      manager.createPayment(command({ paymentId: 'PAY-002' }), sale, checkout, [
        paymentOf('PAY-001', 'UNCERTAIN'),
      ]),
    ).toThrow(errorWith(PaymentManagerErrorCode.UNRESOLVED_PAYMENT_ATTEMPT));
  });
  describe('eligibility checks shared with the Payment Processor', () => {
    it('assertCheckoutIsPayable', () => {
      expect(() =>
        manager.assertCheckoutIsPayable(sale, checkout),
      ).not.toThrow();
      expect(() =>
        manager.assertCheckoutIsPayable(
          sale,
          checkoutWith({ status: 'CANCELLED' }),
        ),
      ).toThrow(errorWith(PaymentManagerErrorCode.CHECKOUT_NOT_PREPARED));
    });
    it('assertPaymentAttemptAllowed', () => {
      expect(() =>
        manager.assertPaymentAttemptAllowed('CHK-001', [
          paymentOf('PAY-001', 'FAILED'),
        ]),
      ).not.toThrow();
      expect(() =>
        manager.assertPaymentAttemptAllowed('CHK-001', [
          paymentOf('PAY-001', 'UNCERTAIN'),
        ]),
      ).toThrow(errorWith(PaymentManagerErrorCode.UNRESOLVED_PAYMENT_ATTEMPT));
    });
    it('assertPaymentHistoryIsConsistent', () => {
      expect(() =>
        manager.assertPaymentHistoryIsConsistent(checkout, [
          paymentOf('PAY-001', 'FAILED'),
        ]),
      ).not.toThrow();
      expect(() =>
        manager.assertPaymentHistoryIsConsistent(checkout, [
          paymentOf('PAY-001', 'FAILED', { saleId: 'SAL-002' }),
        ]),
      ).toThrow(errorWith(PaymentManagerErrorCode.PAYMENT_SALE_MISMATCH));
      expect(() =>
        manager.assertPaymentHistoryIsConsistent(checkout, [
          paymentOf('PAY-001', 'FAILED', { requiredAmount: 1000 }),
        ]),
      ).toThrow(errorWith(PaymentManagerErrorCode.PAYMENT_AMOUNT_MISMATCH));
    });
  });
});
