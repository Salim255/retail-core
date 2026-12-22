import { PaymentState } from '../types/payment-state.type.js';
import {
  applyPaymentStateChanges,
  arePaymentStatesEqual,
  canReturnChange,
  isChangeablePaymentField,
  isNonBlankString,
  isPaymentMethod,
  isPaymentStatus,
  isSupportedPaymentCurrency,
  isTerminalPaymentStatus,
} from './payment-state.utils.js';

describe('payment state utils', () => {
  const pending: PaymentState = {
    paymentId: 'PAY-001',
    saleId: 'SAL-001',
    checkoutId: 'CHK-001',
    method: 'CASH',
    currency: 'EUR',
    requiredAmount: 1210,
    receivedAmount: 0,
    appliedAmount: 0,
    changeAmount: 0,
    status: 'PENDING',
  };

  it('isNonBlankString', () => {
    expect(isNonBlankString('PAY-001')).toBe(true);
    expect(isNonBlankString(' ')).toBe(false);
    expect(isNonBlankString(1)).toBe(false);
  });

  it('recognises methods, statuses and supported currencies', () => {
    expect(isPaymentMethod('CARD')).toBe(true);
    expect(isPaymentMethod('card')).toBe(false);
    expect(isPaymentStatus('UNCERTAIN')).toBe(true);
    expect(isPaymentStatus('PAID')).toBe(false);
    expect(isSupportedPaymentCurrency('EUR')).toBe(true);
    expect(isSupportedPaymentCurrency('USD')).toBe(false);
  });

  it('terminal statuses are SUCCEEDED, FAILED and CANCELLED', () => {
    expect(
      ['SUCCEEDED', 'FAILED', 'CANCELLED'].every((status) =>
        isTerminalPaymentStatus(status as never),
      ),
    ).toBe(true);
    expect(
      ['PENDING', 'PROCESSING', 'UNCERTAIN'].some((status) =>
        isTerminalPaymentStatus(status as never),
      ),
    ).toBe(false);
  });

  it('only cash returns change', () => {
    expect(canReturnChange('CASH')).toBe(true);
    expect(canReturnChange('CARD')).toBe(false);
  });

  it('isChangeablePaymentField', () => {
    expect(isChangeablePaymentField('appliedAmount')).toBe(true);
    expect(isChangeablePaymentField('method')).toBe(false);
  });

  it('applyPaymentStateChanges carries an explicit null', () => {
    expect(
      applyPaymentStateChanges(pending, { appliedAmount: null } as never)
        .appliedAmount,
    ).toBeNull();
  });

  it('applyPaymentStateChanges keeps omitted fields', () => {
    expect(applyPaymentStateChanges(pending, { status: 'PROCESSING' })).toEqual(
      {
        ...pending,
        status: 'PROCESSING',
      },
    );
  });

  it('arePaymentStatesEqual compares every field', () => {
    expect(arePaymentStatesEqual(pending, { ...pending })).toBe(true);
    expect(
      arePaymentStatesEqual(pending, { ...pending, status: 'FAILED' }),
    ).toBe(false);
  });
});
