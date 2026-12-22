import { CheckoutStatus } from '../../../seles/checkout-manager/types/checkout-status.type.js';
import { SaleStatus } from '../../../seles/sale-state/types/sale-status.type.js';
import { PaymentStatus } from '../../payment-state/types/payment-status.type.js';
import { CreatePaymentCommand } from '../types/create-payment-command.type.js';
import { PaymentManagerErrorCode } from '../types/payment-manager-error-code.enum.js';

/** The only properties a CreatePaymentCommand may carry. */
export const CREATE_PAYMENT_COMMAND_FIELDS: readonly (keyof CreatePaymentCommand)[] =
  Object.freeze(['paymentId', 'saleId', 'checkoutId', 'method']);

/** A sale can be paid only once checkout has locked it (PM-08). */
export const PAYABLE_SALE_STATUS: SaleStatus = 'PENDING_PAYMENT';

/** A checkout can be paid only while it holds its reservations (PM-09). */
export const PAYABLE_CHECKOUT_STATUS: CheckoutStatus = 'PREPARED';

/**
 * Whether an existing attempt of the checkout still allows a new one.
 * The whole history counts, not only the latest attempt.
 *
 *   Existing status  New attempt  Reason
 *   PENDING          no           awaiting execution
 *   PROCESSING       no           currently executing
 *   UNCERTAIN        no           outcome unknown: money may be collected
 *   SUCCEEDED        no           checkout already paid
 *   FAILED           yes          definitively failed
 *   CANCELLED        yes          safely terminated
 */
export const NEW_ATTEMPT_ALLOWED_AFTER: Readonly<
  Record<PaymentStatus, boolean>
> = Object.freeze({
  PENDING: false,
  PROCESSING: false,
  UNCERTAIN: false,
  SUCCEEDED: false,
  FAILED: true,
  CANCELLED: true,
});

/** Attempts whose outcome is not settled yet: they block a new one (PM-13). */
export const UNRESOLVED_PAYMENT_STATUSES: readonly PaymentStatus[] =
  Object.freeze(['PENDING', 'PROCESSING', 'UNCERTAIN']);

export const PAYMENT_MANAGER_ERROR_MESSAGES: Readonly<
  Record<PaymentManagerErrorCode, string>
> = Object.freeze({
  [PaymentManagerErrorCode.INVALID_PAYMENT_COMMAND]:
    'Payment command must be an object',
  [PaymentManagerErrorCode.UNEXPECTED_COMMAND_PROPERTY]: `A payment command may only contain ${CREATE_PAYMENT_COMMAND_FIELDS.join(', ')}`,
  [PaymentManagerErrorCode.INVALID_PAYMENT_ID]:
    'Payment id must be a non-blank string',
  [PaymentManagerErrorCode.INVALID_SALE_ID]:
    'Sale id must be a non-blank string',
  [PaymentManagerErrorCode.INVALID_CHECKOUT_ID]:
    'Checkout id must be a non-blank string',
  [PaymentManagerErrorCode.UNSUPPORTED_PAYMENT_METHOD]:
    'Payment method must be CASH or CARD',
  [PaymentManagerErrorCode.SALE_ID_MISMATCH]:
    'The command names a different sale than the one supplied',
  [PaymentManagerErrorCode.CHECKOUT_ID_MISMATCH]:
    'The command names a different checkout than the one supplied',
  [PaymentManagerErrorCode.CHECKOUT_SALE_MISMATCH]:
    'The checkout belongs to a different sale',
  [PaymentManagerErrorCode.SALE_NOT_PENDING_PAYMENT]:
    'Only a sale awaiting payment can be paid',
  [PaymentManagerErrorCode.CHECKOUT_NOT_PREPARED]:
    'Only a prepared checkout can be paid',
  [PaymentManagerErrorCode.PAYMENT_NOT_REQUIRED]:
    'A checkout with nothing to pay needs no payment',
  [PaymentManagerErrorCode.CHECKOUT_AMOUNT_MISMATCH]:
    'The checkout amount differs from the locked sale total',
  [PaymentManagerErrorCode.CURRENCY_MISMATCH]:
    'The sale and checkout currencies differ',
  [PaymentManagerErrorCode.UNSUPPORTED_PAYMENT_CURRENCY]:
    'Payments cannot be taken in the checkout currency',
  [PaymentManagerErrorCode.INVALID_PAYMENT_COLLECTION]:
    'Existing payments must be a list',
  [PaymentManagerErrorCode.DUPLICATE_PAYMENT_RECORD]:
    'Two payment records share the same payment id',
  [PaymentManagerErrorCode.DUPLICATE_PAYMENT_ID]:
    'This payment id is already used and can never be reused',
  [PaymentManagerErrorCode.PAYMENT_SALE_MISMATCH]:
    'A payment of the checkout belongs to a different sale',
  [PaymentManagerErrorCode.PAYMENT_AMOUNT_MISMATCH]:
    'A payment of the checkout requires a different amount',
  [PaymentManagerErrorCode.PAYMENT_CURRENCY_MISMATCH]:
    'A payment of the checkout is in a different currency',
  [PaymentManagerErrorCode.MULTIPLE_SUCCESSFUL_PAYMENTS]:
    'The checkout has more than one successful payment',
  [PaymentManagerErrorCode.CHECKOUT_ALREADY_PAID]:
    'The checkout has already been paid',
  [PaymentManagerErrorCode.UNRESOLVED_PAYMENT_ATTEMPT]:
    'The checkout has a payment attempt that is not resolved yet',
});
