import { AccountState } from '../../../account-state/types/account-state.type.js';
import { DEACTIVATED_ACCOUNT_STATUS } from '../../constants/account-manager.constants.js';
import { DeactivateAccountCommand } from '../../types/deactivate-account-command.type.js';
import { AccountManagerLifecycleTransitionService } from '../account-manager-lifecycle-transition/account-manager-lifecycle-transition.interface.service.js';
import { AccountManagerDeactivationService } from './account-manager-deactivation.interface.service.js';

export class AccountManagerDeactivationServiceImpl extends AccountManagerDeactivationService {
  constructor(
    private readonly lifecycle: AccountManagerLifecycleTransitionService,
  ) {
    super();
  }

  deactivateAccount(
    currentAccount: AccountState,
    command: DeactivateAccountCommand,
  ): AccountState {
    this.lifecycle.assertLifecycleCommandIsValid(command);
    this.lifecycle.assertLifecycleTransitionAllowed(
      currentAccount,
      command,
      DEACTIVATED_ACCOUNT_STATUS,
    );
    return this.lifecycle.changeAccountStatus(
      currentAccount,
      DEACTIVATED_ACCOUNT_STATUS,
    );
  }
}
