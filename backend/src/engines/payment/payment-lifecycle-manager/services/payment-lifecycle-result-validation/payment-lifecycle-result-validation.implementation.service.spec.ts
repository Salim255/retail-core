import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { PaymentMethod } from '../../../payment-state/types/payment-method.type.js';
import { PaymentStatus } from '../../../payment-state/types/payment-status.type.js';
import { PaymentMethodResult } from '../../../payment-method-handler/types/payment-method-result.type.js';
import { PaymentAmountInvariantsServiceImpl } from '../../../payment-amount-validator/services/payment-amount-invariants/payment-amount-invariants.implementation.service.js';
import { PaymentAmountValidationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-validation/payment-amount-validation.implementation.service.js';
import { PaymentAmountSufficiencyServiceImpl } from '../../../payment-amount-validator/services/payment-amount-sufficiency/payment-amount-sufficiency.implementation.service.js';
import { PaymentAmountCashCalculationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-cash-calculation/payment-amount-cash-calculation.implementation.service.js';
import { PaymentAmountCardValidationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-card-validation/payment-amount-card-validation.implementation.service.js';
import { PaymentAmountConsistencyServiceImpl } from '../../../payment-amount-validator/services/payment-amount-consistency/payment-amount-consistency.implementation.service.js';
import { PaymentAmountValidatorServiceImpl } from '../../../payment-amount-validator/services/payment-amount-validator.implementation.service.js';
import { PaymentStateInvariantsServiceImpl } from '../../../payment-state/services/payment-state-invariants/payment-state-invariants.implementation.service.js';
import { PaymentStateCreationServiceImpl } from '../../../payment-state/services/payment-state-creation/payment-state-creation.implementation.service.js';
import { PaymentStateIdentityServiceImpl } from '../../../payment-state/services/payment-state-identity/payment-state-identity.implementation.service.js';
import { PaymentStateServiceImpl } from '../../../payment-state/services/payment-state.implementation.service.js';
import { PaymentLifecycleErrorCode } from '../../types/payment-lifecycle-error-code.enum.js';
import { PaymentLifecycleInvariantsServiceImpl } from '../payment-lifecycle-invariants/payment-lifecycle-invariants.implementation.service.js';
import { PaymentLifecycleResultValidationServiceImpl } from '../payment-lifecycle-result-validation/payment-lifecycle-result-validation.implementation.service.js';

describe('PaymentLifecycleResultValidationServiceImpl', () => {
  // Payment Amount Validator
  const amountInvariants = new PaymentAmountInvariantsServiceImpl();
  const amountValidation = new PaymentAmountValidationServiceImpl(
    amountInvariants,
  );
  const paymentAmountValidator = new PaymentAmountValidatorServiceImpl(
    amountValidation,
    new PaymentAmountSufficiencyServiceImpl(amountInvariants, amountValidation),
    new PaymentAmountCashCalculationServiceImpl(
      amountInvariants,
      amountValidation,
    ),
    new PaymentAmountCardValidationServiceImpl(
      amountInvariants,
      amountValidation,
    ),
    new PaymentAmountConsistencyServiceImpl(amountInvariants, amountValidation),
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
  const invariants = new PaymentLifecycleInvariantsServiceImpl(
    paymentState,
    paymentAmountValidator,
  );
  const resultValidation = new PaymentLifecycleResultValidationServiceImpl(
    invariants,
  );

  const errorWith = (code: string) => expect.objectContaining({ code });
  /** Casts an invalid value past the type checker. */
  const bad = <T>(value: unknown): T => value as T;

  /** PAY-001 of SAL-001 / CHK-001, EUR 12.10; a SUCCEEDED one is fully paid. */
  const paymentWith = (
    status: PaymentStatus,
    method: PaymentMethod = 'CASH',
    changes: Partial<PaymentState> = {},
  ): PaymentState => {
    const paid = status === 'SUCCEEDED' ? 1210 : 0;
    return Object.freeze({
      paymentId: 'PAY-001',
      saleId: 'SAL-001',
      checkoutId: 'CHK-001',
      method,
      currency: 'EUR',
      requiredAmount: 1210,
      receivedAmount: paid,
      appliedAmount: paid,
      changeAmount: 0,
      status,
      ...changes,
    });
  };
  const resultFor = (
    method: PaymentMethod,
    changes: Partial<PaymentMethodResult>,
  ): PaymentMethodResult =>
    Object.freeze({
      paymentId: 'PAY-001',
      saleId: 'SAL-001',
      checkoutId: 'CHK-001',
      method,
      currency: 'EUR',
      requiredAmount: 1210,
      outcome: 'SUCCEEDED' as const,
      receivedAmount: 0,
      appliedAmount: 0,
      changeAmount: 0,
      reason: null,
      ...changes,
    });
  /** Cash: 20.00 received, 12.10 applied, 7.90 returned. Card: exactly 12.10. */
  const succeededResult = (
    method: PaymentMethod = 'CASH',
    changes: Partial<PaymentMethodResult> = {},
  ) =>
    resultFor(method, {
      receivedAmount: method === 'CASH' ? 2000 : 1210,
      appliedAmount: 1210,
      changeAmount: method === 'CASH' ? 790 : 0,
      ...changes,
    });
  const failedResult = (
    method: PaymentMethod = 'CASH',
    changes: Partial<PaymentMethodResult> = {},
  ) =>
    resultFor(method, {
      outcome: 'FAILED',
      reason: 'CARD_DECLINED',
      ...changes,
    });
  const uncertainResult = (
    method: PaymentMethod = 'CASH',
    changes: Partial<PaymentMethodResult> = {},
  ) =>
    resultFor(method, {
      outcome: 'UNCERTAIN',
      reason: 'PAYMENT_RESPONSE_TIMEOUT',
      ...changes,
    });

  const payment = paymentWith('PROCESSING');

  describe('assertPaymentResultMatches', () => {
    it('accepts a result about the payment', () => {
      expect(() =>
        resultValidation.assertPaymentResultMatches(payment, succeededResult()),
      ).not.toThrow();
    });
    it('rejects PAY-002 even when checkout and amount match', () => {
      expect(() =>
        resultValidation.assertPaymentResultMatches(
          payment,
          succeededResult('CASH', { paymentId: 'PAY-002' }),
        ),
      ).toThrow(errorWith(PaymentLifecycleErrorCode.RESULT_PAYMENT_MISMATCH));
    });
    it.each([
      [
        { checkoutId: 'CHK-002' },
        PaymentLifecycleErrorCode.RESULT_ASSOCIATION_MISMATCH,
      ],
      [
        { method: 'CARD' as const },
        PaymentLifecycleErrorCode.RESULT_METHOD_MISMATCH,
      ],
      [
        { requiredAmount: 1209 },
        PaymentLifecycleErrorCode.RESULT_REQUIRED_AMOUNT_MISMATCH,
      ],
      [{ currency: 'USD' }, PaymentLifecycleErrorCode.RESULT_CURRENCY_MISMATCH],
    ])('rejects %o', (changes, code) => {
      expect(() =>
        resultValidation.assertPaymentResultMatches(
          payment,
          succeededResult('CASH', changes),
        ),
      ).toThrow(errorWith(code));
    });
    it('rejects a missing result', () => {
      expect(() =>
        resultValidation.assertPaymentResultMatches(payment, bad(undefined)),
      ).toThrow(errorWith(PaymentLifecycleErrorCode.INVALID_PAYMENT_RESULT));
    });
  });

  describe('assertResultSupportsStatus', () => {
    it.each([
      ['SUCCEEDED', succeededResult()],
      ['SUCCEEDED', succeededResult('CARD')],
      ['FAILED', failedResult()],
      ['UNCERTAIN', uncertainResult()],
    ] as const)('accepts a matching result for %s', (status, result) => {
      expect(() =>
        resultValidation.assertResultSupportsStatus(result, status),
      ).not.toThrow();
    });
    it.each([
      ['SUCCEEDED', failedResult()],
      ['FAILED', uncertainResult()],
      ['FAILED', succeededResult()],
      ['UNCERTAIN', failedResult()],
    ] as const)('rejects the wrong outcome for %s', (status, result) => {
      expect(() =>
        resultValidation.assertResultSupportsStatus(result, status),
      ).toThrow(errorWith(PaymentLifecycleErrorCode.RESULT_OUTCOME_MISMATCH));
    });
    it('checks the reason before the amounts', () => {
      expect(() =>
        resultValidation.assertResultSupportsStatus(
          failedResult('CASH', { reason: null, receivedAmount: 1210 }),
          'FAILED',
        ),
      ).toThrow(errorWith(PaymentLifecycleErrorCode.MISSING_RESULT_REASON));
    });
  });
});
