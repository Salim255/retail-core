import { PaymentAmountInvariantsServiceImpl } from '../../payment-amount-validator/services/payment-amount-invariants/payment-amount-invariants.implementation.service.js';
import { PaymentAmountValidationServiceImpl } from '../../payment-amount-validator/services/payment-amount-validation/payment-amount-validation.implementation.service.js';
import { PaymentAmountSufficiencyServiceImpl } from '../../payment-amount-validator/services/payment-amount-sufficiency/payment-amount-sufficiency.implementation.service.js';
import { PaymentAmountCashCalculationServiceImpl } from '../../payment-amount-validator/services/payment-amount-cash-calculation/payment-amount-cash-calculation.implementation.service.js';
import { PaymentAmountCardValidationServiceImpl } from '../../payment-amount-validator/services/payment-amount-card-validation/payment-amount-card-validation.implementation.service.js';
import { PaymentAmountConsistencyServiceImpl } from '../../payment-amount-validator/services/payment-amount-consistency/payment-amount-consistency.implementation.service.js';
import { PaymentAmountValidatorServiceImpl } from '../../payment-amount-validator/services/payment-amount-validator.implementation.service.js';
import { PaymentState } from '../../payment-state/types/payment-state.type.js';
import { PaymentMethod } from '../../payment-state/types/payment-method.type.js';
import { PaymentStatus } from '../../payment-state/types/payment-status.type.js';
import { PaymentStateInvariantsServiceImpl } from '../../payment-state/services/payment-state-invariants/payment-state-invariants.implementation.service.js';
import { PaymentStateCreationServiceImpl } from '../../payment-state/services/payment-state-creation/payment-state-creation.implementation.service.js';
import { PaymentStateIdentityServiceImpl } from '../../payment-state/services/payment-state-identity/payment-state-identity.implementation.service.js';
import { PaymentStateServiceImpl } from '../../payment-state/services/payment-state.implementation.service.js';
import { CashPaymentCommand } from '../types/cash-payment-command.type.js';
import { CashExecutionEvidence } from '../types/cash-execution-evidence.type.js';
import { CardPaymentCommand } from '../types/card-payment-command.type.js';
import { CardExecutionEvidence } from '../types/card-execution-evidence.type.js';
import { PaymentMethodHandlerErrorCode } from '../types/payment-method-handler-error-code.enum.js';
import { PaymentMethodInvariantsServiceImpl } from './payment-method-invariants/payment-method-invariants.implementation.service.js';
import { PaymentMethodResultNormalizationServiceImpl } from './payment-method-result-normalization/payment-method-result-normalization.implementation.service.js';
import { PaymentMethodCashHandlingServiceImpl } from './payment-method-cash-handling/payment-method-cash-handling.implementation.service.js';
import { PaymentMethodCardHandlingServiceImpl } from './payment-method-card-handling/payment-method-card-handling.implementation.service.js';
import { PaymentMethodSelectionServiceImpl } from './payment-method-selection/payment-method-selection.implementation.service.js';
import { PaymentMethodHandlerServiceImpl } from './payment-method-handler.implementation.service.js';

describe('PaymentMethodHandlerServiceImpl', () => {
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
  const cashHandling = new PaymentMethodCashHandlingServiceImpl(
    invariants,
    normalization,
    paymentAmountValidator,
  );
  const cardHandling = new PaymentMethodCardHandlingServiceImpl(
    invariants,
    normalization,
  );
  const selection = new PaymentMethodSelectionServiceImpl(
    invariants,
    cashHandling,
    cardHandling,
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

  const cashCommand = (
    tenderedAmount = 2000,
    paymentId = 'PAY-001',
  ): CashPaymentCommand => Object.freeze({ paymentId, tenderedAmount });
  const cashCompleted = (
    receivedAmount = 2000,
    returnedChange = 790,
    paymentId = 'PAY-001',
  ): CashExecutionEvidence =>
    Object.freeze({
      paymentId,
      outcome: 'COMPLETED' as const,
      receivedAmount,
      returnedChange,
    });

  const cardCommand = (paymentId = 'PAY-001'): CardPaymentCommand =>
    Object.freeze({ paymentId });
  const cardDeclined = (reason = 'CARD_DECLINED'): CardExecutionEvidence =>
    Object.freeze({
      paymentId: 'PAY-001',
      outcome: 'DECLINED' as const,
      reason,
    });

  const handler = new PaymentMethodHandlerServiceImpl(
    selection,
    cashHandling,
    cardHandling,
  );

  it('cash and card satisfy the same EUR 12.10 obligation differently', () => {
    const cash = handler.handleCashPayment(
      cashPayment,
      cashCommand(),
      cashCompleted(),
    );
    const card = handler.handleCardPayment(
      paymentWith('CARD', { paymentId: 'PAY-002' }),
      cardCommand('PAY-002'),
      Object.freeze({
        paymentId: 'PAY-002',
        outcome: 'APPROVED' as const,
        chargedAmount: 1210,
        currency: 'EUR',
      }),
    );
    expect([
      cash.receivedAmount,
      cash.appliedAmount,
      cash.changeAmount,
      cash.outcome,
    ]).toEqual([2000, 1210, 790, 'SUCCEEDED']);
    expect([
      card.receivedAmount,
      card.appliedAmount,
      card.changeAmount,
      card.outcome,
    ]).toEqual([1210, 1210, 0, 'SUCCEEDED']);
  });

  it('selects the handler from the payment method', () => {
    expect(
      handler.handlePaymentMethod(cardPayment, {
        method: 'CARD',
        command: cardCommand(),
        evidence: cardDeclined(),
      }),
    ).toMatchObject({ outcome: 'FAILED', reason: 'CARD_DECLINED' });
  });

  it('never executes a payment that is not PROCESSING', () => {
    expect(() =>
      handler.handlePaymentMethod(paymentWith('CASH', { status: 'PENDING' }), {
        method: 'CASH',
        command: cashCommand(),
        evidence: cashCompleted(),
      }),
    ).toThrow(errorWith(PaymentMethodHandlerErrorCode.PAYMENT_NOT_PROCESSING));
  });
  it('resolves an UNCERTAIN payment from new evidence, never charging again', () => {
    expect(
      handler.resolvePaymentMethod(
        paymentWith('CARD', { status: 'UNCERTAIN' }),
        {
          method: 'CARD',
          command: cardCommand(),
          evidence: cardDeclined('NOT_CHARGED'),
        },
      ),
    ).toMatchObject({ outcome: 'FAILED', reason: 'NOT_CHARGED' });
    expect(() =>
      handler.resolvePaymentMethod(cardPayment, {
        method: 'CARD',
        command: cardCommand(),
        evidence: cardDeclined(),
      }),
    ).toThrow(errorWith(PaymentMethodHandlerErrorCode.PAYMENT_NOT_UNCERTAIN));
  });
});
