import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleInitiation } from '../../types/sale-initiation.type.js';

/**
 * Sale Change Invariants: the single place where sale management rules
 * are enforced, before any sale state is touched.
 *
 * createSale:
 * - an initiation names a cashier, a location and an ISO currency
 * - existing sales are a list of sale objects
 * assignCustomer / removeCustomer:
 * - a customer id is a non-blank string
 * - the sale is OPEN
 * - assigning requires an anonymous sale; removing requires a customer
 */
export abstract class SaleChangeInvariantsService {
  /**
   * Object -> cashier -> location -> currency.
   * @throws InvalidSaleChangeError naming the first violated rule.
   */
  abstract validateSaleInitiation(initiation: SaleInitiation): void;

  /**
   * Verifies the existing sales are a list of objects.
   * @throws InvalidSaleChangeError otherwise.
   */
  abstract validateExistingSales(existingSales: readonly SaleState[]): void;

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
