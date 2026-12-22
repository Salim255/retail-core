import { CreatePaymentStateInput } from '../types/create-payment-state-input.type.js';
import { PaymentState } from '../types/payment-state.type.js';

/**
 * Payment State: the current authoritative business information of one
 * payment attempt, and the guardian of its validity. It answers: which
 * attempt is this, which sale and checkout it belongs to, how much is
 * required, which method is used, what the outcome is, and how much was
 * received, applied and returned as change.
 *
 * Like Stock, Product and Sale State, it protects its own information and
 * never executes a payment.
 *
 * Money (whole minor units) on a successful payment:
 *   received = applied + change,  applied = required (no partial payments)
 *   CASH: change = received - required    (EUR 20.00 for 12.10: 7.90 back)
 *   CARD: received = applied = required,  change = 0
 * Any other status has no confirmed amounts.
 *
 * This is the public contract. Its work is split across focused
 * sub-services, one folder each:
 * - payment-state-invariants  identity, monetary and status rules
 * - payment-state-creation    new PENDING attempts with defaults
 * - payment-state-identity    the permanent payment id
 * - payment-state-transition  controlled changes (internal to the
 *                             Payment Engine, exported by the module)
 *
 * Not responsible for: generating ids or checking their global uniqueness,
 * deciding whether a checkout is payable, calculating change, executing
 * payments, lifecycle policy, completing purchases, inventory or
 * accounting.
 *
 * Every state is immutable; every operation is synchronous, deterministic
 * and framework-independent.
 */
export abstract class PaymentStateService {
  /** @see PaymentStateCreationService.createPaymentState */
  abstract createPaymentState(input: CreatePaymentStateInput): PaymentState;

  /** @see PaymentStateInvariantsService.validatePaymentState */
  abstract validatePaymentState(state: PaymentState): void;

  /** @see PaymentStateIdentityService.getPaymentIdentity */
  abstract getPaymentIdentity(state: PaymentState): string;
}
