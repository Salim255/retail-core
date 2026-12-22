import { PaymentAmountInvariantsServiceImpl } from '../../../payment-amount-validator/services/payment-amount-invariants/payment-amount-invariants.implementation.service.js';
import { PaymentAmountValidationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-validation/payment-amount-validation.implementation.service.js';
import { PaymentAmountSufficiencyServiceImpl } from '../../../payment-amount-validator/services/payment-amount-sufficiency/payment-amount-sufficiency.implementation.service.js';
import { PaymentAmountCashCalculationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-cash-calculation/payment-amount-cash-calculation.implementation.service.js';
import { PaymentAmountCardValidationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-card-validation/payment-amount-card-validation.implementation.service.js';
import { PaymentAmountConsistencyServiceImpl } from '../../../payment-amount-validator/services/payment-amount-consistency/payment-amount-consistency.implementation.service.js';
import { PaymentAmountValidatorServiceImpl } from '../../../payment-amount-validator/services/payment-amount-validator.implementation.service.js';
import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { PaymentMethod } from '../../../payment-state/types/payment-method.type.js';
import { PaymentStatus } from '../../../payment-state/types/payment-status.type.js';
import { PaymentStateInvariantsServiceImpl } from '../../../payment-state/services/payment-state-invariants/payment-state-invariants.implementation.service.js';
import { PaymentStateCreationServiceImpl } from '../../../payment-state/services/payment-state-creation/payment-state-creation.implementation.service.js';
import { PaymentStateIdentityServiceImpl } from '../../../payment-state/services/payment-state-identity/payment-state-identity.implementation.service.js';
import { PaymentStateServiceImpl } from '../../../payment-state/services/payment-state.implementation.service.js';
import { PaymentMethodResult } from '../../types/payment-method-result.type.js';
import { PaymentMethodHandlerErrorCode } from '../../types/payment-method-handler-error-code.enum.js';
import { PaymentMethodInvariantsServiceImpl } from '../payment-method-invariants/payment-method-invariants.implementation.service.js';
import { PaymentMethodResultNormalizationServiceImpl } from '../payment-method-result-normalization/payment-method-result-normalization.implementation.service.js';

describe('PaymentMethodResultNormalizationServiceImpl', () => {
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
  // Payment State
  const paymentStateInvariants = new PaymentStateInvariantsServiceImpl(
    paymentAmountValidator,
  );
  const paymentState = new PaymentStateServiceImpl(
    paymentStateInvariants,
    new PaymentStateCreationServiceImpl(paymentStateInvariants),
    new PaymentStateIdentityServiceImpl(paymentStateInvariants),
  );
  // Payment Method Handler
  const invariants = new PaymentMethodInvariantsServiceImpl(
    paymentState,
    paymentAmountValidator,
  );
  const normalization = new PaymentMethodResultNormalizationServiceImpl(
    invariants,
  );

  const errorWith = (code: string) => expect.objectContaining({ code });

  /** PAY-001 of SAL-001 / CHK-001: EUR 12.10, PROCESSING, nothing confirmed. */
  const paymentWith = (
    method: PaymentMethod,
    changes: Partial<PaymentState> = {},
  ): PaymentState =>
    Object.freeze({
      paymentId: 'PAY-001',
      saleId: 'SAL-001',
      checkoutId: 'CHK-001',
      method,
      currency: 'EUR',
      requiredAmount: 1210,
      receivedAmount: 0,
      appliedAmount: 0,
      changeAmount: 0,
      status: 'PROCESSING' as PaymentStatus,
      ...changes,
    });
  const cashPayment = paymentWith('CASH');
  const cardPayment = paymentWith('CARD');

  /** The common result shape for PAY-001 with the given outcome fields. */
  const resultOf = (
    method: PaymentMethod,
    changes: Partial<PaymentMethodResult>,
  ): PaymentMethodResult => ({
    paymentId: 'PAY-001',
    saleId: 'SAL-001',
    checkoutId: 'CHK-001',
    method,
    currency: 'EUR',
    requiredAmount: 1210,
    outcome: 'SUCCEEDED',
    receivedAmount: 0,
    appliedAmount: 0,
    changeAmount: 0,
    reason: null,
    ...changes,
  });

  it('normalizes a cash success with change', () => {
    expect(
      normalization.normalizeSucceeded(cashPayment, {
        receivedAmount: 2000,
        appliedAmount: 1210,
        changeAmount: 790,
      }),
    ).toEqual(
      resultOf('CASH', {
        receivedAmount: 2000,
        appliedAmount: 1210,
        changeAmount: 790,
      }),
    );
  });
  it('normalizes a failure and an uncertain outcome with no confirmed money', () => {
    expect(normalization.normalizeFailed(cardPayment, 'CARD_DECLINED')).toEqual(
      resultOf('CARD', { outcome: 'FAILED', reason: 'CARD_DECLINED' }),
    );
    expect(normalization.normalizeUncertain(cardPayment, 'TIMEOUT')).toEqual(
      resultOf('CARD', { outcome: 'UNCERTAIN', reason: 'TIMEOUT' }),
    );
  });
  it('returns frozen results and leaves the payment untouched', () => {
    const result = normalization.normalizeFailed(cashPayment, 'X');
    expect(Object.isFrozen(result)).toBe(true);
    expect(cashPayment.status).toBe('PROCESSING');
  });
  it('refuses a success that does not apply the required amount', () => {
    expect(() =>
      normalization.normalizeSucceeded(cashPayment, {
        receivedAmount: 1000,
        appliedAmount: 1000,
        changeAmount: 0,
      }),
    ).toThrow(
      errorWith(PaymentMethodHandlerErrorCode.INCONSISTENT_RESULT_AMOUNTS),
    );
  });
  it('refuses card change', () => {
    expect(() =>
      normalization.normalizeSucceeded(cardPayment, {
        receivedAmount: 2000,
        appliedAmount: 1210,
        changeAmount: 790,
      }),
    ).toThrow(errorWith(PaymentMethodHandlerErrorCode.CARD_CHANGE_NOT_ALLOWED));
  });
  it('refuses a failure without a reason', () => {
    expect(() => normalization.normalizeFailed(cashPayment, '')).toThrow(
      errorWith(PaymentMethodHandlerErrorCode.INVALID_RESULT_REASON),
    );
  });
});
