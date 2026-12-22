import { CheckoutStatus } from './checkout-status.type.js';

/** The final statuses a PREPARED checkout can be closed with. */
export type CheckoutClosingStatus = Exclude<CheckoutStatus, 'PREPARED'>;
