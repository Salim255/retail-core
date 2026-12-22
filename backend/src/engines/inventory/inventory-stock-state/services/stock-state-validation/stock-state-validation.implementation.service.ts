import { InvalidStockStateError } from '../../errors/inventory-stock-state.errors.js';
import {
  StockState,
  StockStateErrorCode,
} from '../../types/inventory-stock-state.types.js';
import {
  assertNonEmptyIdentifier,
  assertValidQuantity,
} from '../../utils/inventory-stock-state.utils.js';
import { StockStateValidationService } from './stock-state-validation.interface.service.js';

export class StockStateValidationServiceImpl extends StockStateValidationService {
  validateStockState(state: StockState): void {
    if (typeof state !== 'object' || state === null) {
      throw new InvalidStockStateError(StockStateErrorCode.INVALID_STOCK_STATE);
    }
    assertNonEmptyIdentifier(
      state.productId,
      StockStateErrorCode.INVALID_PRODUCT_ID,
    );
    assertNonEmptyIdentifier(
      state.locationId,
      StockStateErrorCode.INVALID_LOCATION_ID,
    );
    assertValidQuantity(
      state.physicalQuantity,
      StockStateErrorCode.INVALID_PHYSICAL_QUANTITY,
    );
    assertValidQuantity(
      state.reservedQuantity,
      StockStateErrorCode.INVALID_RESERVED_QUANTITY,
    );
    if (state.reservedQuantity > state.physicalQuantity) {
      throw new InvalidStockStateError(
        StockStateErrorCode.RESERVED_EXCEEDS_PHYSICAL,
      );
    }
  }
}
