import { SaleState } from '../../../sale-state/types/sale-state.type.js';

/**
 * Sale ID Validation: ensures that every sale has a valid, unique and
 * permanent sale id (SaleState.saleId, e.g. SAL-001) within the sales
 * collection.
 *
 * It is about the sale id only: not the location or cashier (which,
 * with the sale id, make up Sale State's SaleIdentity), and not the
 * customer.
 *
 * An internal responsibility of the Sale Manager, used by its operations;
 * not part of its public contract and not a separate Sales Engine
 * component. The rules are Sale Change Invariants; this service applies
 * them in order.
 *
 * Every sale must be distinguishable from every other sale by its sale
 * id, regardless of its lifecycle status, customer, cashier or location:
 *
 *   Store ST-001, cashier CSH-001: SAL-001, total EUR 150.00
 *   Store ST-002, cashier CSH-002: SAL-001, total EUR 250.00  <- rejected
 *
 * Sale id policy: sale ids are globally unique and case-sensitive, and
 * the caller supplies the complete existing sales collection.
 *
 *   Scenario                                 Expected
 *   Unique sale id                           accepted
 *   Empty existing sales collection          accepted for a valid id
 *   Duplicate open sale id                   rejected
 *   Duplicate pending-payment sale id        rejected
 *   Duplicate completed sale id              rejected
 *   Duplicate cancelled sale id              rejected
 *   Same id at another store                 rejected
 *   Same id with another cashier             rejected
 *   Empty string                             rejected
 *   Whitespace-only string                   rejected
 *   Null sale id                             rejected
 *   Numeric sale id                          rejected
 *   Same id with different letter case       accepted (case-sensitive)
 *   Validation modifies existing collection  prevented
 *
 * Engineering limitation: uniqueness is guaranteed relative to the
 * supplied collection only. Two independent creation operations running
 * concurrently could both pass validation before either resulting sale is
 * accepted. Enforcing uniqueness under concurrency (transactions, unique
 * constraints) is a later concern; this is the domain-level rule.
 */
export abstract class SaleIdValidationService {
  /**
   * Sale id valid -> collection valid -> no existing sale uses the id.
   * Synchronous and deterministic; the collection is never modified.
   * @throws InvalidSaleChangeError: INVALID_SALE_ID,
   *   INVALID_EXISTING_SALES or DUPLICATE_SALE_ID.
   */
  abstract validateNewSaleId(
    saleId: string,
    existingSales: readonly SaleState[],
  ): void;

  /**
   * The changed sale kept its id.
   * @throws InvalidSaleChangeError: SALE_ID_CHANGED.
   */
  abstract validateSaleIdIsPermanent(before: SaleState, after: SaleState): void;
}
