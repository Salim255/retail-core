import { StockIdentity } from '../types/stock-identity.type.js';
import { StockQuantities } from '../types/stock-quantities.type.js';
import { StockState } from '../types/stock-state.type.js';
import { StockStatus } from '../types/stock-status.enum.js';
import { InventoryStockStateService } from './inventory-stock-state.interface.service.js';
import { StockStateCreationService } from './stock-state-creation/stock-state-creation.interface.service.js';
import { StockStateDerivedPropertiesService } from './stock-state-derived-properties/stock-state-derived-properties.interface.service.js';
import { StockStateInvariantsService } from './stock-state-invariants/stock-state-invariants.interface.service.js';

/** Public entry point: delegates each operation to its sub-service. */
export class InventoryStockStateServiceImpl extends InventoryStockStateService {
  constructor(
    private readonly invariants: StockStateInvariantsService,
    private readonly creation: StockStateCreationService,
    private readonly derivedProperties: StockStateDerivedPropertiesService,
  ) {
    super();
  }

  createStockState(
    identity: StockIdentity,
    quantities?: StockQuantities,
  ): StockState {
    return this.creation.createStockState(identity, quantities);
  }

  validateStockState(state: StockState): void {
    this.invariants.validateStockState(state);
  }

  getStockIdentity(state: StockState): StockIdentity {
    return this.derivedProperties.getStockIdentity(state);
  }

  getAvailableQuantity(state: StockState): number {
    return this.derivedProperties.getAvailableQuantity(state);
  }

  getStockStatus(state: StockState): StockStatus {
    return this.derivedProperties.getStockStatus(state);
  }
}
