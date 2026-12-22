export {
  isNonBlankString,
  isPaymentStatus,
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
