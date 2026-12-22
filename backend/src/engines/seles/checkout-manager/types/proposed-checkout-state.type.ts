import { CheckoutState } from './checkout-state.type.js';

/** A proposed next checkout state; identity is always kept from the current one. */
export type ProposedCheckoutState = Omit<
  CheckoutState,
  'checkoutId' | 'saleId' | 'locationId'
>;
