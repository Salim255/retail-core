import { SaleState } from './sale-state.type.js';

/** A proposed next state; identity is always kept from the current one. */
export type ProposedSaleState = Omit<
  SaleState,
  'saleId' | 'locationId' | 'cashierId'
>;
