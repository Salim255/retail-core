import { AccountState } from '../../account-state/types/account-state.type.js';
import { AccountStatus } from '../../account-state/types/account-status.type.js';
import { AccountType } from '../../account-state/types/account-type.type.js';
import { AccountArchivalAssessment } from '../types/account-archival-assessment.type.js';
import { AccountIdentifiers } from '../types/account-identifiers.type.js';
import { ArchiveAccountCommand } from '../types/archive-account-command.type.js';
import { CreateAccountCommand } from '../types/create-account-command.type.js';
import { DeactivateAccountCommand } from '../types/deactivate-account-command.type.js';
import { ReactivateAccountCommand } from '../types/reactivate-account-command.type.js';
import { UpdateAccountInformationCommand } from '../types/update-account-information-command.type.js';
import { AccountManagerCreationService } from './account-manager-creation/account-manager-creation.interface.service.js';
import { AccountManagerIdentityService } from './account-manager-identity/account-manager-identity.interface.service.js';
import { AccountManagerInformationService } from './account-manager-information/account-manager-information.interface.service.js';
import { AccountManagerLifecyclePolicyService } from './account-manager-lifecycle-policy/account-manager-lifecycle-policy.interface.service.js';
import { AccountManagerDeactivationService } from './account-manager-deactivation/account-manager-deactivation.interface.service.js';
import { AccountManagerReactivationService } from './account-manager-reactivation/account-manager-reactivation.interface.service.js';
import { AccountManagerArchivalService } from './account-manager-archival/account-manager-archival.interface.service.js';
import { AccountManagerRetrievalService } from './account-manager-retrieval/account-manager-retrieval.interface.service.js';
import { AccountManagerEligibilityService } from './account-manager-eligibility/account-manager-eligibility.interface.service.js';
import { AccountManagerService } from './account-manager.interface.service.js';

export class AccountManagerServiceImpl extends AccountManagerService {
  constructor(
    private readonly creation: AccountManagerCreationService,
    private readonly identity: AccountManagerIdentityService,
    private readonly information: AccountManagerInformationService,
    private readonly lifecyclePolicy: AccountManagerLifecyclePolicyService,
    private readonly deactivation: AccountManagerDeactivationService,
    private readonly reactivation: AccountManagerReactivationService,
    private readonly archival: AccountManagerArchivalService,
    private readonly retrieval: AccountManagerRetrievalService,
    private readonly eligibility: AccountManagerEligibilityService,
  ) {
    super();
  }

  createAccount(
    command: CreateAccountCommand,
    existingAccounts: readonly AccountState[],
  ): AccountState {
    return this.creation.createAccount(command, existingAccounts);
  }

  assertAccountIdIsUnique(
    accountId: string,
    accounts: readonly AccountState[],
  ): void {
    this.identity.assertAccountIdIsUnique(accountId, accounts);
  }

  assertAccountCodeIsUnique(
    code: string,
    accounts: readonly AccountState[],
  ): void {
    this.identity.assertAccountCodeIsUnique(code, accounts);
  }

  validateAccountIdentifiers(
    identifiers: AccountIdentifiers,
    accounts: readonly AccountState[],
  ): void {
    this.identity.validateAccountIdentifiers(identifiers, accounts);
  }

  updateAccountInformation(
    currentAccount: AccountState,
    command: UpdateAccountInformationCommand,
  ): AccountState {
    return this.information.updateAccountInformation(currentAccount, command);
  }

  canTransitionTo(
    currentAccount: AccountState,
    targetStatus: AccountStatus,
  ): boolean {
    return this.lifecyclePolicy.canTransitionTo(currentAccount, targetStatus);
  }

  deactivateAccount(
    currentAccount: AccountState,
    command: DeactivateAccountCommand,
  ): AccountState {
    return this.deactivation.deactivateAccount(currentAccount, command);
  }

  reactivateAccount(
    currentAccount: AccountState,
    command: ReactivateAccountCommand,
  ): AccountState {
    return this.reactivation.reactivateAccount(currentAccount, command);
  }

  archiveAccount(
    currentAccount: AccountState,
    command: ArchiveAccountCommand,
    assessment: AccountArchivalAssessment,
  ): AccountState {
    return this.archival.archiveAccount(currentAccount, command, assessment);
  }

  findAccountById(
    accountId: string,
    accounts: readonly AccountState[],
  ): AccountState | undefined {
    return this.retrieval.findAccountById(accountId, accounts);
  }

  findAccountByCode(
    code: string,
    accounts: readonly AccountState[],
  ): AccountState | undefined {
    return this.retrieval.findAccountByCode(code, accounts);
  }

  getAccountsByType(
    type: AccountType,
    accounts: readonly AccountState[],
  ): readonly AccountState[] {
    return this.retrieval.getAccountsByType(type, accounts);
  }

  getAccountsByStatus(
    status: AccountStatus,
    accounts: readonly AccountState[],
  ): readonly AccountState[] {
    return this.retrieval.getAccountsByStatus(status, accounts);
  }

  isAccountPostable(currentAccount: AccountState): boolean {
    return this.eligibility.isAccountPostable(currentAccount);
  }

  assertAccountIsPostable(currentAccount: AccountState): void {
    this.eligibility.assertAccountIsPostable(currentAccount);
  }
}
