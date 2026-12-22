import { SaleItemTotal } from '../../types/sale-item-total.type.js';
import { SaleState } from '../../types/sale-state.type.js';
import {
  calculateItemTotalInMinorUnits,
  copySaleItem,
  fromMinorUnits,
} from '../../utils/sale-state.utils.js';
import { SaleStateInvariantsService } from '../sale-state-invariants/sale-state-invariants.interface.service.js';
import { SaleStateTotalsService } from './sale-state-totals.interface.service.js';
import { deepFreeze } from '../../../../../shared/utils/deep-freeze.utils.js';

export class SaleStateTotalsServiceImpl extends SaleStateTotalsService {
  constructor(private readonly invariants: SaleStateInvariantsService) {
    super();
  }

  calculateSaleItemTotals(state: SaleState): readonly SaleItemTotal[] {
    this.invariants.validateSaleState(state);
    return deepFreeze(
      state.items.map((item) => ({
        ...copySaleItem(item),
        itemTotal: fromMinorUnits(calculateItemTotalInMinorUnits(item)),
      })),
    );
  }

  calculateSaleTotal(state: SaleState): number {
    this.invariants.validateSaleState(state);
    return fromMinorUnits(
      state.items.reduce(
        (total, item) => total + calculateItemTotalInMinorUnits(item),
        0,
      ),
    );
  }

  countSaleUnits(state: SaleState): number {
    this.invariants.validateSaleState(state);
    return state.items.reduce((units, item) => units + item.quantity, 0);
  }
}
