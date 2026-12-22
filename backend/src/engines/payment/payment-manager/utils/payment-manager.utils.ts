import { SUCCESSFUL_PAYMENT_STATUS } from '../../payment-state/constants/payment-state.constants.js';
import { PaymentState } from '../../payment-state/types/payment-state.type.js';
import {
  CREATE_PAYMENT_COMMAND_FIELDS,
  UNRESOLVED_PAYMENT_STATUSES,
} from '../constants/payment-manager.constants.js';
import { CreatePaymentCommand } from '../types/create-payment-command.type.js';

export {
  isNonBlankString,
  isPaymentMethod,
} from '../../payment-state/utils/payment-state.utils.js';
export { toMinorUnits } from '../../../seles/sale-state/utils/sale-state.utils.js';

/** True if some value appears more than once. */
export function hasDuplicates(values: readonly string[]): boolean {
  return new Set(values).size !== values.length;
}

/** True if every property of the command is a CreatePaymentCommand field. */
export function hasOnlyCommandFields(command: object): boolean {
  return Object.keys(command).every((field) =>
    CREATE_PAYMENT_COMMAND_FIELDS.includes(field as keyof CreatePaymentCommand),
  );
}

/** Every attempt of one checkout, in collection order. */
export function filterCheckoutPayments(
  payments: readonly PaymentState[],
  checkoutId: string,
): readonly PaymentState[] {
  return payments.filter((payment) => payment.checkoutId === checkoutId);
}

export function isSuccessfulPayment(payment: PaymentState): boolean {
  return payment.status === SUCCESSFUL_PAYMENT_STATUS;
}

export function isUnresolvedPayment(payment: PaymentState): boolean {
  return UNRESOLVED_PAYMENT_STATUSES.includes(payment.status);
}
