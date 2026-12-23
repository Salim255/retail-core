import { AccountState } from '../../../account-state/types/account-state.type.js';
import { AccountIdentifiers } from '../../types/account-identifiers.type.js';

/**
 * Account Manager Identity: protects the uniqueness of account ids and
 * codes for the whole life of the book.
 *
 *   Chart: ACC-001/1000 Cash, ACC-002/1100 Bank, ACC-003/4000 Sales
 *   ACC-001 / 1200  rejected (duplicate id)
 *   ACC-004 / 1000  rejected (duplicate code)
 *   ACC-004 / 1200  accepted
 *
 * Identifiers are reserved permanently: an ACTIVE, INACTIVE or ARCHIVED
 * account keeps its id and code, so code 1000 can never later mean
 * something other than Cash in historical reports. Ids are opaque and
 * case-sensitive; codes are exact digit strings ("0010" and "10" are
 * distinct). Names are descriptive, not identifiers: they may repeat.
 */
export abstract class AccountManagerIdentityService {
  /**
   * Id format (Account State) -> collection valid -> no account has it.
   * @throws on an invalid id, an invalid collection or a duplicate id.
   */
  abstract assertAccountIdIsUnique(
    accountId: string,
    accounts: readonly AccountState[],
  ): void;

  /**
   * Code format (Account State) -> collection valid -> no account has it.
   * @throws on an invalid code, an invalid collection or a duplicate code.
   */
  abstract assertAccountCodeIsUnique(
    code: string,
    accounts: readonly AccountState[],
  ): void;

  /**
   * Identifiers object -> id and code formats -> collection valid -> id
   * unique -> code unique.
   * @throws naming the first violated rule.
   */
  abstract validateAccountIdentifiers(
    identifiers: AccountIdentifiers,
    accounts: readonly AccountState[],
  ): void;
}
