import { deepFreeze } from '../../../../shared/utils/deep-freeze.utils.js';
import { PaymentState } from '../../payment-state/types/payment-state.type.js';
import { PaymentExecutionEvidence } from '../types/payment-execution-evidence.type.js';
import { PaymentResolutionEvidence } from '../types/payment-resolution-evidence.type.js';

export {
  arePaymentStatesEqual,
  isNonBlankString,
} from '../../payment-state/utils/payment-state.utils.js';

/** True for any non-null object. */
export function isObject(value: unknown): value is object {
  return typeof value === 'object' && value !== null;
}

/** True if every property of the value is one of the fields. */
export function hasOnlyFields(
  value: object,
  fields: readonly string[],
): boolean {
  return Object.keys(value).every((field) => fields.includes(field));
}

/** Every payment except the one with this id, in collection order. */
export function excludePayment(
  payments: readonly PaymentState[],
  paymentId: string,
): readonly PaymentState[] {
  return payments.filter((payment) => payment.paymentId !== paymentId);
}

/**
 * The original operation seen through new evidence: the original method
 * and command with the inspection evidence. There is no other command,
 * so nothing new is charged.
 */
export function toInspectionInput(
  evidence: PaymentResolutionEvidence,
): PaymentExecutionEvidence {
  return Object.freeze({
    method: evidence.originalExecution.method,
    command: evidence.originalExecution.command,
    evidence: evidence.inspectionEvidence,
  }) as PaymentExecutionEvidence;
}

/**
 * A deeply frozen copy of the evidence: the result keeps what happened
 * without freezing or sharing the caller's objects. Nested evidence needs
 * a deep freeze; a shallow one would leave it modifiable.
 */
export function preserveEvidence<T>(evidence: T): T {
  return deepFreeze(structuredClone(evidence));
}
