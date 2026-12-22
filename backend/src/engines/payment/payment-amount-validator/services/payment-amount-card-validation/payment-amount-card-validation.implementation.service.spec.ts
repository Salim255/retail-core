import { PaymentAmountErrorCode } from '../../types/payment-amount-error-code.enum.js';
import { CardAmountValidationInput } from '../../types/card-amount-validation-input.type.js';
import { PaymentAmountInvariantsServiceImpl } from '../payment-amount-invariants/payment-amount-invariants.implementation.service.js';
import { PaymentAmountValidationServiceImpl } from '../payment-amount-validation/payment-amount-validation.implementation.service.js';
import { PaymentAmountCardValidationServiceImpl } from '../payment-amount-card-validation/payment-amount-card-validation.implementation.service.js';

describe('PaymentAmountCardValidationServiceImpl', () => {
  const invariants = new PaymentAmountInvariantsServiceImpl();
  const validation = new PaymentAmountValidationServiceImpl(invariants);
  const cardValidation = new PaymentAmountCardValidationServiceImpl(
    invariants,
    validation,
  );

  const errorWith = (code: PaymentAmountErrorCode) =>
    expect.objectContaining({ code });
  /** Casts an invalid value past the type checker. */
  const bad = <T>(value: unknown): T => value as T;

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

  it('accepts the exact amount in the required currency', () => {
    expect(() =>
      cardValidation.validateCardPaymentAmount(card()),
    ).not.toThrow();
  });

  it.each([
    ['one cent below', 1209],
    ['one cent above', 1211],
    ['an overpayment', 2000],
    ['nothing', 0],
  ])('rejects a charge of %s', (_label, chargedAmount) => {
    expect(() =>
      cardValidation.validateCardPaymentAmount(card({ chargedAmount })),
    ).toThrow(errorWith(PaymentAmountErrorCode.PAYMENT_AMOUNT_MISMATCH));
  });

  it('rejects a charge in another currency', () => {
    expect(() =>
      cardValidation.validateCardPaymentAmount(
        card({ chargedCurrency: 'USD' }),
      ),
    ).toThrow(errorWith(PaymentAmountErrorCode.PAYMENT_CURRENCY_MISMATCH));
  });

  it('reports the currency before the amount', () => {
    expect(() =>
      cardValidation.validateCardPaymentAmount(
        card({ chargedCurrency: 'USD', chargedAmount: 1 }),
      ),
    ).toThrow(errorWith(PaymentAmountErrorCode.PAYMENT_CURRENCY_MISMATCH));
  });

  it('rejects an unsupported required currency', () => {
    expect(() =>
      cardValidation.validateCardPaymentAmount(
        card({ requiredCurrency: 'USD', chargedCurrency: 'USD' }),
      ),
    ).toThrow(errorWith(PaymentAmountErrorCode.UNSUPPORTED_CURRENCY));
  });

  it('rejects a negative or fractional confirmed charge', () => {
    expect(() =>
      cardValidation.validateCardPaymentAmount(card({ chargedAmount: -1210 })),
    ).toThrow(errorWith(PaymentAmountErrorCode.NEGATIVE_AMOUNT));
    expect(() =>
      cardValidation.validateCardPaymentAmount(card({ chargedAmount: 12.1 })),
    ).toThrow(errorWith(PaymentAmountErrorCode.FRACTIONAL_AMOUNT));
  });

  it('rejects an invalid required amount or input', () => {
    expect(() =>
      cardValidation.validateCardPaymentAmount(card({ requiredAmount: 0 })),
    ).toThrow(errorWith(PaymentAmountErrorCode.INVALID_REQUIRED_AMOUNT));
    expect(() => cardValidation.validateCardPaymentAmount(bad(null))).toThrow(
      errorWith(PaymentAmountErrorCode.INVALID_CARD_AMOUNT_INPUT),
    );
  });
});
