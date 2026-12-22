import { NewSaleDefinition } from '../../types/new-sale-definition.type.js';
import { SaleState } from '../../types/sale-state.type.js';

/** Sale State Creation: starts a new, empty sale. */
export abstract class SaleStateCreationService {
  /**
   * Creates a validated, immutable OPEN sale with no items and an
   * anonymous customer (customerId null).
   * @throws InvalidSaleStateError if the definition is invalid.
   */
  abstract createSaleState(definition: NewSaleDefinition): SaleState;
}
