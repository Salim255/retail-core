import { SaleIdentity } from '../../types/sale-identity.type.js';
import { SaleState } from '../../types/sale-state.type.js';

/** Sale State Identity: the permanent identity of a sale: id, location, cashier. */
export abstract class SaleStateIdentityService {
  /**
   * The sale's id, location and cashier, as a frozen object.
   * @throws InvalidSaleStateError if the state is invalid.
   */
  abstract getSaleIdentity(state: SaleState): SaleIdentity;
}
