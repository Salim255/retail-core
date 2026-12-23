import { AccountState } from '../../../account-state/types/account-state.type.js';
import { AccountStatus } from '../../../account-state/types/account-status.type.js';
import { AccountType } from '../../../account-state/types/account-type.type.js';
import { selectAccounts } from '../../utils/account-manager.utils.js';
import { AccountManagerInvariantsService } from '../account-manager-invariants/account-manager-invariants.interface.service.js';
import { AccountManagerRetrievalService } from './account-manager-retrieval.interface.service.js';

export class AccountManagerRetrievalServiceImpl extends AccountManagerRetrievalService {
  constructor(private readonly invariants: AccountManagerInvariantsService) {
    super();
  }

  findAccountById(
    accountId: string,
    accounts: readonly AccountState[],
  ): AccountState | undefined {
    this.invariants.validateAccountId(accountId);
    this.invariants.validateAccountCollection(accounts);
    return accounts.find((account) => account.accountId === accountId);
  }

  findAccountByCode(
    code: string,
    accounts: readonly AccountState[],
  ): AccountState | undefined {
    this.invariants.validateAccountCode(code);
    this.invariants.validateAccountCollection(accounts);
    return accounts.find((account) => account.code === code);
  }

  getAccountsByType(
    type: AccountType,
    accounts: readonly AccountState[],
  ): readonly AccountState[] {
    this.invariants.validateAccountType(type);
    this.invariants.validateAccountCollection(accounts);
    return selectAccounts(accounts, (account) => account.type === type);
  }

  getAccountsByStatus(
    status: AccountStatus,
    accounts: readonly AccountState[],
  ): readonly AccountState[] {
    this.invariants.validateAccountStatus(status);
    this.invariants.validateAccountCollection(accounts);
    return selectAccounts(accounts, (account) => account.status === status);
  }
}
