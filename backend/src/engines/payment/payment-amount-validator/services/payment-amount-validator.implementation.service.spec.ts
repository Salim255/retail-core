import { PaymentAmountErrorCode } from '../types/payment-amount-error-code.enum.js';
import { CardAmountValidationInput } from '../types/card-amount-validation-input.type.js';
import { PaymentAmountInvariantsServiceImpl } from './payment-amount-invariants/payment-amount-invariants.implementation.service.js';
import { PaymentAmountValidationServiceImpl } from './payment-amount-validation/payment-amount-validation.implementation.service.js';
import { PaymentAmountSufficiencyServiceImpl } from './payment-amount-sufficiency/payment-amount-sufficiency.implementation.service.js';
import { PaymentAmountCashCalculationServiceImpl } from './payment-amount-cash-calculation/payment-amount-cash-calculation.implementation.service.js';
import { PaymentAmountCardValidationServiceImpl } from './payment-amount-card-validation/payment-amount-card-validation.implementation.service.js';
import { PaymentAmountConsistencyServiceImpl } from './payment-amount-consistency/payment-amount-consistency.implementation.service.js';
import { PaymentAmountValidatorServiceImpl } from './payment-amount-validator.implementation.service.js';

describe('PaymentAmountValidatorServiceImpl', () => {
  const invariants = new PaymentAmountInvariantsServiceImpl();
  const validation = new PaymentAmountValidationServiceImpl(invariants);
  const sufficiency = new PaymentAmountSufficiencyServiceImpl(
    invariants,
    validation,
  );
  const cashCalculation = new PaymentAmountCashCalculationServiceImpl(
    invariants,
    validation,
  );
  const cardValidation = new PaymentAmountCardValidationServiceImpl(
    invariants,
    validation,
  );
  const consistency = new PaymentAmountConsistencyServiceImpl(
    invariants,
    validation,
  );

  const errorWith = (code: PaymentAmountErrorCode) =>
    expect.objectContaining({ code });

  /** EUR 12.10 card charge against a EUR 12.10 obligation. */
  const card = (
    changes: Partial<CardAmountValidationInput> = {},
  ): CardAmountValidationInput =>
    Object.freeze({
      requiredAmount: 1210,
      requiredCurrency: 'EUR',
      chargedAmount: 1210,
      chargedCurrency: 'EUR',
      ...changes,
    });

  const validator = new PaymentAmountValidatorServiceImpl(
    validation,
    sufficiency,
    cashCalculation,
    cardValidation,
    consistency,
  );

  it('EUR 20.00 for EUR 12.10: sufficient, 7.90 change, consistent once confirmed', () => {
    expect(validator.hasSufficientAmount(1210, 2000)).toBe(true);
    expect(validator.calculateOutstandingAmount(1210, 2000)).toBe(0);
    expect(validator.calculateCashChange(1210, 2000)).toBe(790);
    const breakdown = validator.calculateCashAmountBreakdown(1210, 2000);
    expect(() =>
      validator.validatePaymentAmountConsistency({
        method: 'CASH',
        status: 'SUCCEEDED',
        requiredAmount: breakdown.requiredAmount,
        receivedAmount: breakdown.tenderedAmount,
        appliedAmount: breakdown.expectedAppliedAmount,
        changeAmount: breakdown.requiredChangeAmount,
      }),
    ).not.toThrow();
  });

  it('EUR 8.00 for EUR 12.10: 4.10 short, no change can be calculated', () => {
    expect(validator.hasSufficientAmount(1210, 800)).toBe(false);
    expect(validator.calculateOutstandingAmount(1210, 800)).toBe(410);
    expect(() => validator.calculateCashChange(1210, 800)).toThrow(
      errorWith(PaymentAmountErrorCode.INSUFFICIENT_PAYMENT_AMOUNT),
    );
  });

  it('validates single amounts and card charges', () => {
    expect(() => validator.validateMonetaryAmount(0)).not.toThrow();
    expect(() => validator.validateRequiredAmount(0)).toThrow(
      errorWith(PaymentAmountErrorCode.INVALID_REQUIRED_AMOUNT),
    );
    expect(() => validator.validateCardPaymentAmount(card())).not.toThrow();
    expect(() =>
      validator.validateCardPaymentAmount(card({ chargedAmount: 1211 })),
    ).toThrow(errorWith(PaymentAmountErrorCode.PAYMENT_AMOUNT_MISMATCH));
  });
});
