import { AccountStatus } from './account-status.type.js';
import { AccountType } from './account-type.type.js';

/**
 * One financial account. It holds no balance (derived from posted journal
 * entries by the Ledger Manager) and no normal balance side (derived from
 * its type).
 */
export interface AccountState {
  /** Permanent internal identity, referenced by financial transactions. */
  readonly accountId: string;
  /** Business accounting identifier: ASCII digits, leading zeros kept. */
  readonly code: string;
  /** Human-readable name; may be renamed. */
  readonly name: string;
  /** The account's purpose; may be empty. */
  readonly description: string;
  /** Financial classification; permanent. */
  readonly type: AccountType;
  /** Currency of its financial records; permanent (EUR). */
  readonly currency: string;
  readonly status: AccountStatus;
}
