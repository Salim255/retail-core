import { AccountStateService } from '../../../account-state/services/account-state.interface.service.js';
import { AccountState } from '../../../account-state/types/account-state.type.js';
import { CREATE_ACCOUNT_COMMAND_FIELDS } from '../../constants/account-manager.constants.js';
import { CreateAccountCommand } from '../../types/create-account-command.type.js';
import { AccountManagerInvariantsService } from '../account-manager-invariants/account-manager-invariants.interface.service.js';
import { AccountManagerCreationService } from './account-manager-creation.interface.service.js';

export class AccountManagerCreationServiceImpl extends AccountManagerCreationService {
  constructor(
    private readonly invariants: AccountManagerInvariantsService,
    private readonly accountState: AccountStateService,
  ) {
    super();
  }

  createAccount(
    command: CreateAccountCommand,
    existingAccounts: readonly AccountState[],
  ): AccountState {
    // 1. command
    this.invariants.validateAccountCommand(command);
    this.invariants.validateCommandHasOnlyFields(
      command,
      CREATE_ACCOUNT_COMMAND_FIELDS,
    );
    // 2. chart of accounts
    this.invariants.validateAccountCollection(existingAccounts);
    // 3. the account itself, built and validated by Account State
    const account = this.accountState.createAccountState(command);
    // 4. against the chart of accounts
    this.invariants.validateAccountIdIsUnique(
      account.accountId,
      existingAccounts,
    );
    this.invariants.validateAccountCodeIsUnique(account.code, existingAccounts);
    return account;
  }
}
