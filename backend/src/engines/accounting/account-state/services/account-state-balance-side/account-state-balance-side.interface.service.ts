import { AccountBalanceSide } from '../../types/account-balance-side.type.js';
import { AccountState } from '../../types/account-state.type.js';

/**
 * Account State Balance Side: the normal balance side, derived from the
 * account type (NORMAL_BALANCE_SIDE) rather than stored.
 *
 *   Cash (ASSET, DEBIT):      debit 100, credit 30 -> balance 70
 *   Sales (REVENUE, CREDIT):  credit 100, debit 30 -> balance 70
 *
 * The balance itself comes from posted journal entries (Ledger Manager),
 * never from the Account State.
 */
export abstract class AccountStateBalanceSideService {
  /**
   * @returns DEBIT for ASSET and EXPENSE; CREDIT for LIABILITY, EQUITY
   *   and REVENUE.
   * @throws InvalidAccountStateError if the state is invalid.
   */
  abstract getNormalBalanceSide(state: AccountState): AccountBalanceSide;
}
