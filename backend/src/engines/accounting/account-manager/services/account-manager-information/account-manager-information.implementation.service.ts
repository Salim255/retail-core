import { AccountStateTransitionService } from '../../../account-state/services/account-state-transition/account-state-transition.interface.service.js';
import { AccountState } from '../../../account-state/types/account-state.type.js';
import { UPDATE_ACCOUNT_INFORMATION_COMMAND_FIELDS } from '../../constants/account-manager.constants.js';
import { UpdateAccountInformationCommand } from '../../types/update-account-information-command.type.js';
import { toAccountInformationChanges } from '../../utils/account-manager.utils.js';
import { AccountManagerInvariantsService } from '../account-manager-invariants/account-manager-invariants.interface.service.js';
import { AccountManagerInformationService } from './account-manager-information.interface.service.js';

export class AccountManagerInformationServiceImpl extends AccountManagerInformationService {
  constructor(
    private readonly invariants: AccountManagerInvariantsService,
    private readonly accountStateTransition: AccountStateTransitionService,
  ) {
    super();
  }

  updateAccountInformation(
    currentAccount: AccountState,
    command: UpdateAccountInformationCommand,
  ): AccountState {
    // 1. command
    this.invariants.validateAccountCommand(command);
    this.invariants.validateCommandHasOnlyFields(
      command,
      UPDATE_ACCOUNT_INFORMATION_COMMAND_FIELDS,
    );
    // 2. fields
    this.invariants.validateAccountId(command.accountId);
    this.invariants.validateInformationUpdateIsNotEmpty(command);
    // 3. current account
    this.invariants.validateAccountState(currentAccount);
    // 4. cross-checks
    this.invariants.validateCommandMatchesAccount(command, currentAccount);
    this.invariants.validateAccountIsNotArchived(currentAccount);
    // 5. transition, validated and frozen by Account State
    return this.accountStateTransition.transitionAccountState(
      currentAccount,
      toAccountInformationChanges(command),
    );
  }
}
