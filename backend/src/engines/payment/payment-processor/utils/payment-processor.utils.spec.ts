import { PaymentState } from '../../payment-state/types/payment-state.type.js';
import { PaymentExecutionEvidence } from '../types/payment-execution-evidence.type.js';
import {
  excludePayment,
  hasOnlyFields,
  isObject,
  preserveEvidence,
  toInspectionInput,
} from './payment-processor.utils.js';

describe('payment processor utils', () => {
  const paymentOf = (paymentId: string): PaymentState =>
    Object.freeze({
      paymentId,
      saleId: 'SAL-001',
      checkoutId: 'CHK-001',
      method: 'CARD' as const,
      currency: 'EUR',
      requiredAmount: 1210,
      receivedAmount: 0,
      appliedAmount: 0,
      changeAmount: 0,
      status: 'FAILED' as const,
    });
  const original: PaymentExecutionEvidence = Object.freeze({
    method: 'CASH' as const,
    command: Object.freeze({ paymentId: 'PAY-001', tenderedAmount: 2000 }),
    evidence: Object.freeze({
      paymentId: 'PAY-001',
      outcome: 'UNKNOWN' as const,
    }),
  });

  it('isObject', () => {
    expect(isObject({})).toBe(true);
    expect(isObject([])).toBe(true);
    expect(isObject(null)).toBe(false);
    expect(isObject('x')).toBe(false);
    expect(isObject(undefined)).toBe(false);
  });

  it('hasOnlyFields', () => {
    expect(hasOnlyFields({ paymentId: 'P' }, ['paymentId', 'evidence'])).toBe(
      true,
    );
    expect(hasOnlyFields({}, ['paymentId'])).toBe(true);
    expect(
      hasOnlyFields({ paymentId: 'P', success: true }, ['paymentId']),
    ).toBe(false);
  });

  it('excludePayment keeps order and is case-sensitive', () => {
    const a = paymentOf('PAY-001');
    const b = paymentOf('PAY-002');
    const c = paymentOf('PAY-003');
    expect(excludePayment([a, b, c], 'PAY-002')).toEqual([a, c]);
    expect(excludePayment([a, b, c], 'pay-002')).toEqual([a, b, c]);
  });

  it('toInspectionInput reuses the original method and command', () => {
    const inspection = Object.freeze({
      paymentId: 'PAY-001',
      outcome: 'NOT_COLLECTED' as const,
    });
    const input = toInspectionInput({
      paymentId: 'PAY-001',
      originalExecution: original,
      inspectionEvidence: inspection,
    });
    expect(input).toEqual({
      method: 'CASH',
      command: { paymentId: 'PAY-001', tenderedAmount: 2000 },
      evidence: inspection,
    });
    expect(input.command).toBe(original.command);
    expect(Object.isFrozen(input)).toBe(true);
  });

  it('preserveEvidence returns a deeply frozen copy', () => {
    const evidence = { method: 'CARD', nested: { reason: 'X' } };
    const kept = preserveEvidence(evidence);
    expect(kept).toEqual(evidence);
    expect(kept).not.toBe(evidence);
    expect(Object.isFrozen(kept)).toBe(true);
    expect(Object.isFrozen(kept.nested)).toBe(true);
    expect(Object.isFrozen(evidence)).toBe(false);
    expect(Object.isFrozen(evidence.nested)).toBe(false);
  });
});
