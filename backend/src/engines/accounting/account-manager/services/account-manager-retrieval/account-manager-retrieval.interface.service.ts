import { AccountState } from '../../../account-state/types/account-state.type.js';
import { AccountStatus } from '../../../account-state/types/account-status.type.js';
import { AccountType } from '../../../account-state/types/account-type.type.js';

/**
 * Account Manager Retrieval: read-only lookups in the chart of accounts,
 * e.g. before building a financial transaction.
 *
 *   Scenario                      Behaviour
 *   existing id or code           the matching account
 *   valid but unknown id or code  undefined
 *   invalid id or code format     domain error
 *   two accounts matching         integrity error
 *   inactive or archived account  returned
 *   no account of a type/status   empty list
 *   unknown type or status        domain error
 *
 * Archived accounts stay retrievable: historical transactions still
 * reference them. Retrieving an account says nothing about whether it
 * may receive a posting.
 */
export abstract class AccountManagerRetrievalService {
  /** Id format -> collection valid -> the account with this exact id. */
  abstract findAccountById(
    accountId: string,
    accounts: readonly AccountState[],
  ): AccountState | undefined;

  /** Code format -> collection valid -> the account with this exact code. */
  abstract findAccountByCode(
    code: string,
    accounts: readonly AccountState[],
  ): AccountState | undefined;

  /** Type recognized -> collection valid -> its accounts, frozen. */
  abstract getAccountsByType(
    type: AccountType,
    accounts: readonly AccountState[],
  ): readonly AccountState[];

  /** Status recognized -> collection valid -> its accounts, frozen. */
  abstract getAccountsByStatus(
    status: AccountStatus,
    accounts: readonly AccountState[],
  ): readonly AccountState[];
}
