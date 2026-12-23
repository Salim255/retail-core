import { AccountBalanceSide } from '../types/account-balance-side.type.js';
import { AccountState } from '../types/account-state.type.js';
import { AccountStatus } from '../types/account-status.type.js';
import { AccountType } from '../types/account-type.type.js';
import { CreateAccountStateInput } from '../types/create-account-state-input.type.js';
import { AccountStateBalanceSideService } from './account-state-balance-side/account-state-balance-side.interface.service.js';
import { AccountStateCreationService } from './account-state-creation/account-state-creation.interface.service.js';
import { AccountStateIdentityService } from './account-state-identity/account-state-identity.interface.service.js';
import { AccountStateInvariantsService } from './account-state-invariants/account-state-invariants.interface.service.js';
import { AccountStateService } from './account-state.interface.service.js';

export class AccountStateServiceImpl extends AccountStateService {
  constructor(
    private readonly invariants: AccountStateInvariantsService,
    private readonly creation: AccountStateCreationService,
    private readonly identity: AccountStateIdentityService,
    private readonly balanceSide: AccountStateBalanceSideService,
  ) {
    super();
  }

  createAccountState(input: CreateAccountStateInput): AccountState {
    return this.creation.createAccountState(input);
  }

  validateAccountState(state: AccountState): void {
    this.invariants.validateAccountState(state);
  }

  validateAccountId(accountId: string): void {
    this.invariants.validateAccountId(accountId);
  }

  validateAccountCode(code: string): void {
    this.invariants.validateAccountCode(code);
  }

  validateAccountType(type: AccountType): void {
    this.invariants.validateAccountType(type);
  }

  validateAccountStatus(status: AccountStatus): void {
    this.invariants.validateAccountStatus(status);
  }

  getAccountIdentity(state: AccountState): string {
    return this.identity.getAccountIdentity(state);
  }

  getNormalBalanceSide(state: AccountState): AccountBalanceSide {
    return this.balanceSide.getNormalBalanceSide(state);
  }
}
