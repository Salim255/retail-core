import { AccountState } from '../../../account-state/types/account-state.type.js';
import { ARCHIVED_ACCOUNT_STATUS } from '../../constants/account-manager.constants.js';
import { AccountArchivalAssessment } from '../../types/account-archival-assessment.type.js';
import { ArchiveAccountCommand } from '../../types/archive-account-command.type.js';
import { AccountManagerInvariantsService } from '../account-manager-invariants/account-manager-invariants.interface.service.js';
import { AccountManagerLifecycleTransitionService } from '../account-manager-lifecycle-transition/account-manager-lifecycle-transition.interface.service.js';
import { AccountManagerArchivalService } from './account-manager-archival.interface.service.js';

export class AccountManagerArchivalServiceImpl extends AccountManagerArchivalService {
  constructor(
    private readonly invariants: AccountManagerInvariantsService,
    private readonly lifecycle: AccountManagerLifecycleTransitionService,
  ) {
    super();
  }

  archiveAccount(
    currentAccount: AccountState,
    command: ArchiveAccountCommand,
    assessment: AccountArchivalAssessment,
  ): AccountState {
    // 1. requests
    this.lifecycle.assertLifecycleCommandIsValid(command);
    this.invariants.validateArchivalAssessment(assessment);
    // 2. current account and structural lifecycle
    this.lifecycle.assertLifecycleTransitionAllowed(
      currentAccount,
      command,
      ARCHIVED_ACCOUNT_STATUS,
    );
    // 3. financial eligibility
    this.invariants.validateAssessmentBelongsToAccount(
      assessment,
      currentAccount,
    );
    this.invariants.validateAssessmentCurrencyMatches(
      assessment,
      currentAccount,
    );
    this.invariants.validateAccountBalanceIsZero(assessment);
    this.invariants.validateNoOutstandingReferences(assessment);
    // 4. transition
    return this.lifecycle.changeAccountStatus(
      currentAccount,
      ARCHIVED_ACCOUNT_STATUS,
    );
  }
}
