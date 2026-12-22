import { PaymentState } from '../../payment-state/types/payment-state.type.js';
import { PaymentStatus } from '../../payment-state/types/payment-status.type.js';
import {
  filterCheckoutPayments,
  hasDuplicates,
  hasOnlyCommandFields,
  isSuccessfulPayment,
  isUnresolvedPayment,
} from './payment-manager.utils.js';

describe('payment manager utils', () => {
  const paymentOf = (
    paymentId: string,
    checkoutId: string,
    status: PaymentStatus,
  ): PaymentState =>
    Object.freeze({
      paymentId,
      saleId: 'SAL-001',
      checkoutId,
      method: 'CARD' as const,
      currency: 'EUR',
      requiredAmount: 1210,
      receivedAmount: 0,
      appliedAmount: 0,
      changeAmount: 0,
      status,
    });

  it('hasDuplicates', () => {
    expect(hasDuplicates([])).toBe(false);
    expect(hasDuplicates(['PAY-001', 'pay-001'])).toBe(false);
    expect(hasDuplicates(['PAY-001', 'PAY-002', 'PAY-001'])).toBe(true);
  });

  it('hasOnlyCommandFields', () => {
    expect(
      hasOnlyCommandFields({
        paymentId: 'P',
        saleId: 'S',
        checkoutId: 'C',
        method: 'CASH',
      }),
    ).toBe(true);
    expect(hasOnlyCommandFields({})).toBe(true);
    expect(hasOnlyCommandFields({ paymentId: 'P', amount: 1 })).toBe(false);
  });

  it('filterCheckoutPayments keeps order and leaves other checkouts out', () => {
    const a = paymentOf('PAY-001', 'CHK-001', 'FAILED');
    const b = paymentOf('PAY-002', 'CHK-002', 'PENDING');
    const c = paymentOf('PAY-003', 'CHK-001', 'PENDING');
    expect(filterCheckoutPayments([a, b, c], 'CHK-001')).toEqual([a, c]);
    expect(filterCheckoutPayments([a, b, c], 'chk-001')).toEqual([]);
  });

  it.each([
    ['PENDING', false, true],
    ['PROCESSING', false, true],
    ['UNCERTAIN', false, true],
    ['SUCCEEDED', true, false],
    ['FAILED', false, false],
    ['CANCELLED', false, false],
  ] as const)(
    '%s: successful %s, unresolved %s',
    (status, successful, unresolved) => {
      const payment = paymentOf('PAY-001', 'CHK-001', status);
      expect(isSuccessfulPayment(payment)).toBe(successful);
      expect(isUnresolvedPayment(payment)).toBe(unresolved);
    },
  );
});
