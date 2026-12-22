import { AccountState } from '../../types/account-state.type.js';
import { AccountStateInvariantsService } from '../account-state-invariants/account-state-invariants.interface.service.js';
import { AccountStateIdentityService } from './account-state-identity.interface.service.js';

export class AccountStateIdentityServiceImpl extends AccountStateIdentityService {
  constructor(private readonly invariants: AccountStateInvariantsService) {
    super();
  }

  getAccountIdentity(state: AccountState): string {
    this.invariants.validateAccountState(state);
    return state.accountId;
  }
}
