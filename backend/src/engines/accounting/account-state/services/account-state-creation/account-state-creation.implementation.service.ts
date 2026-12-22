import {
  DEFAULT_ACCOUNT_CURRENCY,
  DEFAULT_ACCOUNT_DESCRIPTION,
  INITIAL_ACCOUNT_STATUS,
} from '../../constants/account-state.constants.js';
import { AccountState } from '../../types/account-state.type.js';
import { CreateAccountStateInput } from '../../types/create-account-state-input.type.js';
import { AccountStateInvariantsService } from '../account-state-invariants/account-state-invariants.interface.service.js';
import { AccountStateCreationService } from './account-state-creation.interface.service.js';

export class AccountStateCreationServiceImpl extends AccountStateCreationService {
  constructor(private readonly invariants: AccountStateInvariantsService) {
    super();
  }

  createAccountState(input: CreateAccountStateInput): AccountState {
    // 1. input
    this.invariants.validateCreateAccountInput(input);
    this.invariants.validateInputHasNoAssignedFields(input);
    this.invariants.validateInputHasOnlyKnownProperties(input);
    // 2. the new account, with its assigned values
    const state: AccountState = Object.freeze({
      accountId: input.accountId,
      code: input.code,
      name: input.name,
      description:
        input.description === undefined
          ? DEFAULT_ACCOUNT_DESCRIPTION
          : input.description,
      type: input.type,
      currency: DEFAULT_ACCOUNT_CURRENCY,
      status: INITIAL_ACCOUNT_STATUS,
    });
    // 3. validated
    this.invariants.validateAccountState(state);
    return state;
  }
}
