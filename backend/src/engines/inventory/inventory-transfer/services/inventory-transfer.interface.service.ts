import { StockState } from '../../inventory-stock-state/types/stock-state.type.js';
import { TransferRequest } from '../types/transfer-request.type.js';
import { TransferResult } from '../types/transfer-result.type.js';

/**
 * Inventory Transfer: moves a quantity of a product from one inventory
 * location to another while keeping both Stock States consistent.
 *
 * Unlike the Stock Manager, which changes one Stock State, it coordinates
 * two: the source (where stock comes from) and the destination (where it
 * goes). It never creates or consumes inventory: it only redistributes it,
 * so the total physical quantity across both locations stays the same.
 *
 * This is the public contract. Its work is split across focused
 * sub-services, one folder each:
 * - transfer-invariants  enforces the request and route invariants
 * - stock-transfer       moves the stock, all or nothing
 *
 * Not responsible for (handled elsewhere):
 * - stock in transit between dispatch and arrival (not implemented yet)
 * - moving reserved stock or reservations
 * - recording the movement -> inventory-movement-journal
 * - storing stock states or generating transfer ids
 *
 * Every operation is synchronous, deterministic and framework-independent.
 */
export abstract class InventoryTransferService {
  /** @see StockTransferService.transferStock */
  abstract transferStock(
    source: StockState,
    destination: StockState,
    request: TransferRequest,
  ): TransferResult;
}
