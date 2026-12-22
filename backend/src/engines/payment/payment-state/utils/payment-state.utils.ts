import {
  CHANGEABLE_PAYMENT_FIELDS,
  CHANGE_GIVING_PAYMENT_METHODS,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  SUPPORTED_PAYMENT_CURRENCIES,
  TERMINAL_PAYMENT_STATUSES,
} from '../constants/payment-state.constants.js';
import { PaymentMethod } from '../types/payment-method.type.js';
import { PaymentState } from '../types/payment-state.type.js';
import { PaymentStateChanges } from '../types/payment-state-changes.type.js';
import { PaymentStatus } from '../types/payment-status.type.js';

export function isNonBlankString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/** A whole number above 0 within the safe range; rejects NaN and Infinity. */
export function isPositiveSafeInteger(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) > 0;
}

/** A whole number of 0 or more within the safe range. */
export function isNonNegativeSafeInteger(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) >= 0;
}

export function isPaymentMethod(value: unknown): value is PaymentMethod {
  return PAYMENT_METHODS.includes(value as PaymentMethod);
}

export function isPaymentStatus(value: unknown): value is PaymentStatus {
  return PAYMENT_STATUSES.includes(value as PaymentStatus);
}

export function isSupportedPaymentCurrency(value: unknown): value is string {
  return SUPPORTED_PAYMENT_CURRENCIES.includes(value as string);
}

export function isTerminalPaymentStatus(status: PaymentStatus): boolean {
  return TERMINAL_PAYMENT_STATUSES.includes(status);
}

export function canReturnChange(method: PaymentMethod): boolean {
  return CHANGE_GIVING_PAYMENT_METHODS.includes(method);
}

/** True if no money is confirmed: received, applied and change all 0. */
export function hasNoConfirmedAmounts(state: PaymentState): boolean {
  return (
    state.receivedAmount === 0 &&
    state.appliedAmount === 0 &&
    state.changeAmount === 0
  );
}

export function isChangeablePaymentField(
  field: string,
): field is keyof PaymentStateChanges {
  return CHANGEABLE_PAYMENT_FIELDS.includes(field as keyof PaymentStateChanges);
}

/** The value given for a field, or the current one when it was omitted. */
function changedOrCurrent<T>(value: T | undefined, current: T): T {
  return value === undefined ? current : value;
}

/**
 * The current state with the given changes applied; nothing else moves.
 * Only an omitted (undefined) field keeps its value: an explicit null is
 * carried into the result, so validation rejects it.
 */
export function applyPaymentStateChanges(
  current: PaymentState,
  changes: PaymentStateChanges,
): PaymentState {
  return {
    ...current,
    status: changedOrCurrent(changes.status, current.status),
    receivedAmount: changedOrCurrent(
      changes.receivedAmount,
      current.receivedAmount,
    ),
    appliedAmount: changedOrCurrent(
      changes.appliedAmount,
      current.appliedAmount,
    ),
    changeAmount: changedOrCurrent(changes.changeAmount, current.changeAmount),
  };
}

const PAYMENT_STATE_FIELDS: readonly (keyof PaymentState)[] = Object.freeze([
  'paymentId',
  'saleId',
  'checkoutId',
  'method',
  'currency',
  'requiredAmount',
  'receivedAmount',
  'appliedAmount',
  'changeAmount',
  'status',
]);

/** True if both states hold the same value in every field. */
export function arePaymentStatesEqual(
  left: PaymentState,
  right: PaymentState,
): boolean {
  return PAYMENT_STATE_FIELDS.every((field) => left[field] === right[field]);
}
