import { AccountState } from '../../../account-state/types/account-state.type.js';
import { AccountIdentifiers } from '../../types/account-identifiers.type.js';
import { AccountManagerInvariantsService } from '../account-manager-invariants/account-manager-invariants.interface.service.js';
import { AccountManagerIdentityService } from './account-manager-identity.interface.service.js';

export class AccountManagerIdentityServiceImpl extends AccountManagerIdentityService {
  constructor(private readonly invariants: AccountManagerInvariantsService) {
    super();
  }

  assertAccountIdIsUnique(
    accountId: string,
    accounts: readonly AccountState[],
  ): void {
    this.invariants.validateAccountId(accountId);
    this.invariants.validateAccountCollection(accounts);
    this.invariants.validateAccountIdIsUnique(accountId, accounts);
  }

  assertAccountCodeIsUnique(
    code: string,
    accounts: readonly AccountState[],
  ): void {
    this.invariants.validateAccountCode(code);
    this.invariants.validateAccountCollection(accounts);
    this.invariants.validateAccountCodeIsUnique(code, accounts);
  }

  validateAccountIdentifiers(
    identifiers: AccountIdentifiers,
    accounts: readonly AccountState[],
  ): void {
    // 1. request
    this.invariants.validateAccountIdentifiers(identifiers);
    // 2. formats
    this.invariants.validateAccountId(identifiers.accountId);
    this.invariants.validateAccountCode(identifiers.code);
    // 3. chart of accounts
    this.invariants.validateAccountCollection(accounts);
    // 4. uniqueness
    this.invariants.validateAccountIdIsUnique(identifiers.accountId, accounts);
    this.invariants.validateAccountCodeIsUnique(identifiers.code, accounts);
  }
}
