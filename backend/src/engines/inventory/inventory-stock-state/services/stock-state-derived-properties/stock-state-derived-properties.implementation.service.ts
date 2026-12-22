import { StockIdentity } from '../../types/stock-identity.type.js';
import { StockState } from '../../types/stock-state.type.js';
import { StockStatus } from '../../types/stock-status.enum.js';
import { StockStateInvariantsService } from '../stock-state-invariants/stock-state-invariants.interface.service.js';
import { StockStateDerivedPropertiesService } from './stock-state-derived-properties.interface.service.js';

export class StockStateDerivedPropertiesServiceImpl extends StockStateDerivedPropertiesService {
  constructor(private readonly invariants: StockStateInvariantsService) {
    super();
  }

  getStockIdentity(state: StockState): StockIdentity {
    this.invariants.validateStockState(state);
    return Object.freeze({
      productId: state.productId,
      locationId: state.locationId,
    });
  }

  getAvailableQuantity(state: StockState): number {
    this.invariants.validateStockState(state);
    return state.physicalQuantity - state.reservedQuantity;
  }

  getStockStatus(state: StockState): StockStatus {
    this.invariants.validateStockState(state);
    if (state.physicalQuantity === 0) return StockStatus.EMPTY;
    if (state.reservedQuantity === 0) return StockStatus.AVAILABLE;
    if (state.reservedQuantity < state.physicalQuantity) {
      return StockStatus.PARTIALLY_RESERVED;
    }
    return StockStatus.FULLY_RESERVED;
  }
}
