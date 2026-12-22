import { NORMAL_BALANCE_SIDE } from '../../constants/account-state.constants.js';
import { AccountBalanceSide } from '../../types/account-balance-side.type.js';
import { AccountState } from '../../types/account-state.type.js';
import { AccountStateInvariantsService } from '../account-state-invariants/account-state-invariants.interface.service.js';
import { AccountStateBalanceSideService } from './account-state-balance-side.interface.service.js';

export class AccountStateBalanceSideServiceImpl extends AccountStateBalanceSideService {
  constructor(private readonly invariants: AccountStateInvariantsService) {
    super();
  }

  getNormalBalanceSide(state: AccountState): AccountBalanceSide {
    this.invariants.validateAccountState(state);
    return NORMAL_BALANCE_SIDE[state.type];
  }
}
