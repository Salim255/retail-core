import { InvalidStockStateError } from '../../errors/inventory-stock-state.errors.js';
import { StockState } from '../../types/stock-state.type.js';
import { StockStateErrorCode } from '../../types/stock-state-error-code.enum.js';
import {
  assertNonEmptyIdentifier,
  assertValidQuantity,
} from '../../utils/inventory-stock-state.utils.js';
import { StockStateInvariantsService } from './stock-state-invariants.interface.service.js';

export class StockStateInvariantsServiceImpl extends StockStateInvariantsService {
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
