export {
  canReturnChange,
  isPaymentMethod,
  isPaymentStatus,
  isSupportedPaymentCurrency,
} from '../../payment-state/utils/payment-state.utils.js';

/** A number that is neither NaN nor infinite; never coerces. */
export function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

export function isObject(value: unknown): value is object {
  return typeof value === 'object' && value !== null;
}
