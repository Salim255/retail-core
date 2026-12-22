/** True for whole numbers from 1 up to the largest safe integer. */
export function isPositiveSafeInteger(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) > 0;
}
