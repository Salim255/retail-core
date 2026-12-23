import { AccountState } from '../../../account-state/types/account-state.type.js';
import { AccountStatus } from '../../../account-state/types/account-status.type.js';
import { AccountManagerInvariantsService } from '../account-manager-invariants/account-manager-invariants.interface.service.js';
import { AccountManagerLifecyclePolicyService } from './account-manager-lifecycle-policy.interface.service.js';

export class AccountManagerLifecyclePolicyServiceImpl extends AccountManagerLifecyclePolicyService {
  constructor(private readonly invariants: AccountManagerInvariantsService) {
    super();
  }

  canTransitionTo(
    currentAccount: AccountState,
    targetStatus: AccountStatus,
  ): boolean {
    this.invariants.validateAccountState(currentAccount);
    this.invariants.validateAccountStatus(targetStatus);
    return this.invariants.isTransitionAllowed(
      currentAccount.status,
      targetStatus,
    );
  }
}
