import { NewSaleDefinition, SaleState } from '../../types/sale-state.types.js';

/** Sale State Creation: starts a new, empty sale. */
export abstract class SaleStateCreationService {
  /**
   * Creates a validated, immutable OPEN sale with no items.
   * @throws InvalidSaleStateError if the definition is invalid.
   */
  abstract createSaleState(definition: NewSaleDefinition): SaleState;
}
