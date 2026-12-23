import { AccountState } from '../../../account-state/types/account-state.type.js';
import { REACTIVATED_ACCOUNT_STATUS } from '../../constants/account-manager.constants.js';
import { ReactivateAccountCommand } from '../../types/reactivate-account-command.type.js';
import { AccountManagerLifecycleTransitionService } from '../account-manager-lifecycle-transition/account-manager-lifecycle-transition.interface.service.js';
import { AccountManagerReactivationService } from './account-manager-reactivation.interface.service.js';

export class AccountManagerReactivationServiceImpl extends AccountManagerReactivationService {
  constructor(
    private readonly lifecycle: AccountManagerLifecycleTransitionService,
  ) {
    super();
  }

  reactivateAccount(
    currentAccount: AccountState,
    command: ReactivateAccountCommand,
  ): AccountState {
    this.lifecycle.assertLifecycleCommandIsValid(command);
    this.lifecycle.assertLifecycleTransitionAllowed(
      currentAccount,
      command,
      REACTIVATED_ACCOUNT_STATUS,
    );
    return this.lifecycle.changeAccountStatus(
      currentAccount,
      REACTIVATED_ACCOUNT_STATUS,
    );
  }
}
