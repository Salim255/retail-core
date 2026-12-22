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
import { PaymentStateTransitionServiceImpl } from '../../../payment-state/services/payment-state-transition/payment-state-transition.implementation.service.js';
import { PaymentStateServiceImpl } from '../../../payment-state/services/payment-state.implementation.service.js';
import { PaymentLifecycleErrorCode } from '../../types/payment-lifecycle-error-code.enum.js';
import { PaymentLifecycleInvariantsServiceImpl } from '../payment-lifecycle-invariants/payment-lifecycle-invariants.implementation.service.js';
import { PaymentLifecycleTransitionServiceImpl } from '../payment-lifecycle-transition/payment-lifecycle-transition.implementation.service.js';
import { PaymentLifecycleResultValidationServiceImpl } from '../payment-lifecycle-result-validation/payment-lifecycle-result-validation.implementation.service.js';
import { PaymentLifecycleSuccessServiceImpl } from '../payment-lifecycle-success/payment-lifecycle-success.implementation.service.js';

describe('PaymentLifecycleSuccessServiceImpl', () => {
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
  const transition = new PaymentLifecycleTransitionServiceImpl(
    invariants,
    new PaymentStateTransitionServiceImpl(paymentStateInvariants),
  );
  const resultValidation = new PaymentLifecycleResultValidationServiceImpl(
    invariants,
  );
  const success = new PaymentLifecycleSuccessServiceImpl(
    transition,
    resultValidation,
  );

  const errorWith = (code: string) => expect.objectContaining({ code });
  /** Casts an invalid value past the type checker. */
  const bad = <T>(value: unknown): T => value as T;

  const STATUSES: readonly PaymentStatus[] = [
    'PENDING',
    'PROCESSING',
    'UNCERTAIN',
    'SUCCEEDED',
    'FAILED',
    'CANCELLED',
  ];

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

  it.each(STATUSES)(
    'from %s: accepted only from PROCESSING or UNCERTAIN',
    (status) => {
      const run = () =>
        success.markPaymentSucceeded(paymentWith(status), {
          paymentId: 'PAY-001',
          result: succeededResult(),
        });
      if (['PROCESSING', 'UNCERTAIN'].includes(status))
        expect(run).not.toThrow();
      else
        expect(run).toThrow(
          errorWith(PaymentLifecycleErrorCode.PAYMENT_TRANSITION_NOT_ALLOWED),
        );
    },
  );

  const succeed = (
    result: PaymentMethodResult,
    payment: PaymentState = paymentWith('PROCESSING', result.method),
  ) => success.markPaymentSucceeded(payment, { paymentId: 'PAY-001', result });

  it('cash: status and amounts change together', () => {
    const before = paymentWith('PROCESSING');
    const after = succeed(succeededResult(), before);
    expect(after).toEqual({
      ...before,
      status: 'SUCCEEDED',
      receivedAmount: 2000,
      appliedAmount: 1210,
      changeAmount: 790,
    });
    expect(Object.isFrozen(after)).toBe(true);
    expect(before).toMatchObject({ status: 'PROCESSING', receivedAmount: 0 });
  });
  it('card: exactly the required amount, no change', () => {
    expect(succeed(succeededResult('CARD'))).toMatchObject({
      status: 'SUCCEEDED',
      receivedAmount: 1210,
      appliedAmount: 1210,
      changeAmount: 0,
    });
  });
  it('resolves an UNCERTAIN payment as collected', () => {
    expect(
      succeed(succeededResult('CARD'), paymentWith('UNCERTAIN', 'CARD')).status,
    ).toBe('SUCCEEDED');
  });
  it.each([
    [
      'another payment',
      { paymentId: 'PAY-002' },
      PaymentLifecycleErrorCode.RESULT_PAYMENT_MISMATCH,
    ],
    [
      'another checkout',
      { checkoutId: 'CHK-002' },
      PaymentLifecycleErrorCode.RESULT_ASSOCIATION_MISMATCH,
    ],
    [
      'another currency',
      { currency: 'USD' },
      PaymentLifecycleErrorCode.RESULT_CURRENCY_MISMATCH,
    ],
    [
      'another method',
      { method: 'CARD' as const },
      PaymentLifecycleErrorCode.RESULT_METHOD_MISMATCH,
    ],
    [
      'another required amount',
      { requiredAmount: 1000 },
      PaymentLifecycleErrorCode.RESULT_REQUIRED_AMOUNT_MISMATCH,
    ],
    [
      'applied below required',
      { receivedAmount: 1000, appliedAmount: 1000, changeAmount: 0 },
      PaymentLifecycleErrorCode.APPLIED_AMOUNT_MISMATCH,
    ],
    [
      'applied above required',
      { appliedAmount: 1300, changeAmount: 700 },
      PaymentLifecycleErrorCode.APPLIED_AMOUNT_MISMATCH,
    ],
    [
      'incorrect change',
      { changeAmount: 500 },
      PaymentLifecycleErrorCode.RECEIVED_AMOUNT_MISMATCH,
    ],
    [
      'a failure reason',
      { reason: 'CARD_DECLINED' },
      PaymentLifecycleErrorCode.UNEXPECTED_RESULT_REASON,
    ],
  ] as const)('rejects a result with %s', (_label, changes, code) => {
    expect(() =>
      succeed(succeededResult('CASH', changes), paymentWith('PROCESSING')),
    ).toThrow(errorWith(code));
  });
  it('rejects card change', () => {
    expect(() =>
      succeed(
        succeededResult('CARD', { receivedAmount: 2000, changeAmount: 790 }),
      ),
    ).toThrow(errorWith(PaymentLifecycleErrorCode.CARD_CHANGE_NOT_ALLOWED));
  });
  it('rejects a FAILED result', () => {
    expect(() => succeed(failedResult())).toThrow(
      errorWith(PaymentLifecycleErrorCode.RESULT_OUTCOME_MISMATCH),
    );
  });
  it('rejects a command without evidence or with extra properties', () => {
    expect(() =>
      success.markPaymentSucceeded(
        paymentWith('PROCESSING'),
        bad({ paymentId: 'PAY-001' }),
      ),
    ).toThrow(errorWith(PaymentLifecycleErrorCode.INVALID_PAYMENT_RESULT));
    expect(() =>
      success.markPaymentSucceeded(
        paymentWith('PROCESSING'),
        bad({
          paymentId: 'PAY-001',
          result: succeededResult(),
          appliedAmount: 1210,
        }),
      ),
    ).toThrow(errorWith(PaymentLifecycleErrorCode.UNEXPECTED_COMMAND_PROPERTY));
  });
  it('checks the transition before the result', () => {
    expect(() =>
      succeed(
        succeededResult('CASH', { paymentId: 'PAY-002' }),
        paymentWith('PENDING'),
      ),
    ).toThrow(
      errorWith(PaymentLifecycleErrorCode.PAYMENT_TRANSITION_NOT_ALLOWED),
    );
  });
});
