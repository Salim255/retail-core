import { EMPTY_STOCK_QUANTITIES } from '../../constants/inventory-stock-state.constants.js';
import {
  StockIdentity,
  StockQuantities,
  StockState,
} from '../../types/inventory-stock-state.types.js';
import { StockStateInvariantsService } from '../stock-state-invariants/stock-state-invariants.interface.service.js';
import { StockStateCreationService } from './stock-state-creation.interface.service.js';

export class StockStateCreationServiceImpl extends StockStateCreationService {
  constructor(private readonly invariants: StockStateInvariantsService) {
    super();
  }

  createStockState(
    identity: StockIdentity,
    quantities: StockQuantities = EMPTY_STOCK_QUANTITIES,
  ): StockState {
    const state: StockState = {
      productId: identity?.productId,
      locationId: identity?.locationId,
      physicalQuantity: quantities?.physicalQuantity,
      reservedQuantity: quantities?.reservedQuantity,
    };
    this.invariants.validateStockState(state);
    return Object.freeze(state);
  }
}
