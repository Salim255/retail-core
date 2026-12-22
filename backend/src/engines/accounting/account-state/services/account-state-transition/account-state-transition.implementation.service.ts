import { AccountStateChanges } from '../../types/account-state-changes.type.js';
import { AccountState } from '../../types/account-state.type.js';
import { applyAccountStateChanges } from '../../utils/account-state.utils.js';
import { AccountStateInvariantsService } from '../account-state-invariants/account-state-invariants.interface.service.js';
import { AccountStateTransitionService } from './account-state-transition.interface.service.js';

export class AccountStateTransitionServiceImpl extends AccountStateTransitionService {
  constructor(private readonly invariants: AccountStateInvariantsService) {
    super();
  }

  transitionAccountState(
    currentState: AccountState,
    changes: AccountStateChanges,
  ): AccountState {
    // 1. current state
    this.invariants.validateAccountState(currentState);
    // 2. requested changes
    this.invariants.validateAccountChanges(changes);
    this.invariants.validateChangesKeepPermanentFields(changes);
    this.invariants.validateChangesHaveOnlyKnownProperties(changes);
    this.invariants.validateAccountIsNotArchived(currentState);
    // 3. candidate state
    const next = applyAccountStateChanges(currentState, changes);
    // 4. resulting state
    this.invariants.validateAccountState(next);
    // 5. immutable
    return Object.freeze(next);
  }
}
