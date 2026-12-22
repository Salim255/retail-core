import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleCreationRequest } from '../../types/sale-creation-request.type.js';

/**
 * Sale Change Invariants: the single place where sale management rules
 * are enforced, before any sale state is touched.
 *
 * Creation request:
 * - a request names a location, a cashier and an ISO currency
 * Sale id, saleId (policy: globally unique, case-sensitive, checked
 * against the complete sales collection supplied by the caller):
 * - a sale id is a non-blank string: not empty, not whitespace only,
 *   not null, not a number
 * - the sales collection is a list of sales
 * - a sale id is unique: no existing sale uses it, whatever that sale's
 *   status (open, pending payment, completed or cancelled), location,
 *   cashier or customer; completed and cancelled ids are never reused
 * - a sale id is permanent: it never changes
 * Customer:
 * - a customer id is a non-blank string
 * - the sale is OPEN
 * - assigning requires an anonymous sale; removing requires a customer
 *
 * Every check only reads its arguments; none modifies the collection.
 */
export abstract class SaleChangeInvariantsService {
  /**
   * Object -> location -> cashier -> currency. The sale id has its own
   * rules: see assertSaleIdIsValid.
   * @throws InvalidSaleChangeError naming the first violated rule.
   */
  abstract validateSaleCreationRequest(request: SaleCreationRequest): void;

  /**
   * Verifies a sale id is a non-blank string.
   * @throws InvalidSaleChangeError: INVALID_SALE_ID.
   */
  abstract assertSaleIdIsValid(saleId: string): void;

  /**
   * Verifies the sales collection is a list of sale objects.
   * @throws InvalidSaleChangeError: INVALID_EXISTING_SALES.
   */
  abstract assertSalesCollectionIsValid(
    existingSales: readonly SaleState[],
  ): void;

  /**
   * Verifies no sale in the collection uses the id (case-sensitive),
   * checking every sale regardless of status, location or cashier.
   * @throws InvalidSaleChangeError: DUPLICATE_SALE_ID.
   */
  abstract assertSaleIdIsUnique(
    saleId: string,
    existingSales: readonly SaleState[],
  ): void;

  /**
   * Verifies a change kept the sale's id.
   * @throws InvalidSaleChangeError: SALE_ID_CHANGED.
   */
  abstract assertSaleIdIsPermanent(before: SaleState, after: SaleState): void;

  /**
   * Verifies a customer id is a non-blank string.
   * @throws InvalidSaleChangeError otherwise.
   */
  abstract validateCustomerId(customerId: string): void;

  /**
   * Verifies a sale is valid and OPEN.
   * @throws InvalidSaleStateError if the state is invalid.
   * @throws InvalidSaleChangeError if the sale is not OPEN.
   */
  abstract validateSaleIsOpen(state: SaleState): void;

  /**
   * Verifies the sale is an anonymous purchase.
   * @throws InvalidSaleChangeError if a customer is already assigned.
   */
  abstract validateSaleIsAnonymous(state: SaleState): void;

  /**
   * Verifies the sale is associated with a customer.
   * @throws InvalidSaleChangeError if the sale is anonymous.
   */
  abstract validateSaleHasCustomer(state: SaleState): void;
}
