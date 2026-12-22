import { EMPTY_STOCK_QUANTITIES } from '../../constants/inventory-stock-state.constants.js';
import {
  StockIdentity,
  StockQuantities,
  StockState,
} from '../../types/inventory-stock-state.types.js';
import { StockStateValidationService } from '../stock-state-validation/stock-state-validation.interface.service.js';
import { StockStateCreationService } from './stock-state-creation.interface.service.js';

export class StockStateCreationServiceImpl extends StockStateCreationService {
  constructor(private readonly validation: StockStateValidationService) {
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
    this.validation.validateStockState(state);
    return Object.freeze(state);
  }
}
