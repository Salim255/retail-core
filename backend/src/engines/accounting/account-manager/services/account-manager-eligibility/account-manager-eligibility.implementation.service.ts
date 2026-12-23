import { AccountState } from '../../../account-state/types/account-state.type.js';
import { AccountManagerInvariantsService } from '../account-manager-invariants/account-manager-invariants.interface.service.js';
import { AccountManagerEligibilityService } from './account-manager-eligibility.interface.service.js';

export class AccountManagerEligibilityServiceImpl extends AccountManagerEligibilityService {
  constructor(private readonly invariants: AccountManagerInvariantsService) {
    super();
  }

  isAccountPostable(currentAccount: AccountState): boolean {
    this.invariants.validateAccountState(currentAccount);
    return this.invariants.isAccountPostable(currentAccount);
  }

  assertAccountIsPostable(currentAccount: AccountState): void {
    this.invariants.validateAccountState(currentAccount);
    this.invariants.validateAccountIsPostable(currentAccount);
  }
}
