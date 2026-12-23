import { AccountStateTransitionService } from '../../../account-state/services/account-state-transition/account-state-transition.interface.service.js';
import { AccountState } from '../../../account-state/types/account-state.type.js';
import { AccountStatus } from '../../../account-state/types/account-status.type.js';
import { ACCOUNT_LIFECYCLE_COMMAND_FIELDS } from '../../constants/account-manager.constants.js';
import { AccountCommand } from '../../types/account-command.type.js';
import { AccountManagerInvariantsService } from '../account-manager-invariants/account-manager-invariants.interface.service.js';
import { AccountManagerLifecycleTransitionService } from './account-manager-lifecycle-transition.interface.service.js';

export class AccountManagerLifecycleTransitionServiceImpl extends AccountManagerLifecycleTransitionService {
  constructor(
    private readonly invariants: AccountManagerInvariantsService,
    private readonly accountStateTransition: AccountStateTransitionService,
  ) {
    super();
  }

  assertLifecycleCommandIsValid(command: AccountCommand): void {
    this.invariants.validateAccountCommand(command);
    this.invariants.validateCommandHasOnlyFields(
      command,
      ACCOUNT_LIFECYCLE_COMMAND_FIELDS,
    );
    this.invariants.validateAccountId(command.accountId);
  }

  assertLifecycleTransitionAllowed(
    currentAccount: AccountState,
    command: AccountCommand,
    targetStatus: AccountStatus,
  ): void {
    this.invariants.validateAccountState(currentAccount);
    this.invariants.validateCommandMatchesAccount(command, currentAccount);
    this.invariants.validateTransitionAllowed(currentAccount, targetStatus);
  }

  changeAccountStatus(
    currentAccount: AccountState,
    targetStatus: AccountStatus,
  ): AccountState {
    return this.accountStateTransition.transitionAccountState(currentAccount, {
      status: targetStatus,
    });
  }
}
