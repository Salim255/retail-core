import { PAYMENT_METHOD_OUTCOMES } from '../constants/payment-method-handler.constants.js';
import { PaymentMethodOutcome } from '../types/payment-method-outcome.type.js';

export {
  isNonBlankString,
  isNonNegativeSafeInteger,
  isPositiveSafeInteger,
} from '../../payment-state/utils/payment-state.utils.js';

export function isObject(value: unknown): value is object {
  return typeof value === 'object' && value !== null;
}

/** True if every own property of the value is one of the given fields. */
export function hasOnlyFields(
  value: object,
  fields: readonly string[],
): boolean {
  return Object.keys(value).every((field) => fields.includes(field));
}

export function isPaymentMethodOutcome(
  value: unknown,
): value is PaymentMethodOutcome {
  return PAYMENT_METHOD_OUTCOMES.includes(value as PaymentMethodOutcome);
}

/** True if the value is a key of the table (an outcome it knows). */
export function isKnownOutcome<T extends string>(
  table: Readonly<Record<T, unknown>>,
  value: unknown,
): value is T {
  return typeof value === 'string' && Object.hasOwn(table, value);
}

/**
 * Change due on a cash tender, in cents: C = T - R. A temporary home:
 * the Payment Amount Validator will own the reusable calculations.
 */
export function calculateCashChange(
  tenderedAmount: number,
  requiredAmount: number,
): number {
  return tenderedAmount - requiredAmount;
}
