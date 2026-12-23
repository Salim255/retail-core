import { Module } from '@nestjs/common';
import { AccountStateModule } from '../account-state/account-state.module.js';
import { AccountStateTransitionService } from '../account-state/services/account-state-transition/account-state-transition.interface.service.js';
import { AccountStateService } from '../account-state/services/account-state.interface.service.js';
import { AccountManagerInvariantsServiceImpl } from './services/account-manager-invariants/account-manager-invariants.implementation.service.js';
import { AccountManagerInvariantsService } from './services/account-manager-invariants/account-manager-invariants.interface.service.js';
import { AccountManagerCreationServiceImpl } from './services/account-manager-creation/account-manager-creation.implementation.service.js';
import { AccountManagerCreationService } from './services/account-manager-creation/account-manager-creation.interface.service.js';
import { AccountManagerIdentityServiceImpl } from './services/account-manager-identity/account-manager-identity.implementation.service.js';
import { AccountManagerIdentityService } from './services/account-manager-identity/account-manager-identity.interface.service.js';
import { AccountManagerInformationServiceImpl } from './services/account-manager-information/account-manager-information.implementation.service.js';
import { AccountManagerInformationService } from './services/account-manager-information/account-manager-information.interface.service.js';
import { AccountManagerLifecyclePolicyServiceImpl } from './services/account-manager-lifecycle-policy/account-manager-lifecycle-policy.implementation.service.js';
import { AccountManagerLifecyclePolicyService } from './services/account-manager-lifecycle-policy/account-manager-lifecycle-policy.interface.service.js';
import { AccountManagerLifecycleTransitionServiceImpl } from './services/account-manager-lifecycle-transition/account-manager-lifecycle-transition.implementation.service.js';
import { AccountManagerLifecycleTransitionService } from './services/account-manager-lifecycle-transition/account-manager-lifecycle-transition.interface.service.js';
import { AccountManagerDeactivationServiceImpl } from './services/account-manager-deactivation/account-manager-deactivation.implementation.service.js';
import { AccountManagerDeactivationService } from './services/account-manager-deactivation/account-manager-deactivation.interface.service.js';
import { AccountManagerReactivationServiceImpl } from './services/account-manager-reactivation/account-manager-reactivation.implementation.service.js';
import { AccountManagerReactivationService } from './services/account-manager-reactivation/account-manager-reactivation.interface.service.js';
import { AccountManagerArchivalServiceImpl } from './services/account-manager-archival/account-manager-archival.implementation.service.js';
import { AccountManagerArchivalService } from './services/account-manager-archival/account-manager-archival.interface.service.js';
import { AccountManagerRetrievalServiceImpl } from './services/account-manager-retrieval/account-manager-retrieval.implementation.service.js';
import { AccountManagerRetrievalService } from './services/account-manager-retrieval/account-manager-retrieval.interface.service.js';
import { AccountManagerEligibilityServiceImpl } from './services/account-manager-eligibility/account-manager-eligibility.implementation.service.js';
import { AccountManagerEligibilityService } from './services/account-manager-eligibility/account-manager-eligibility.interface.service.js';
import { AccountManagerServiceImpl } from './services/account-manager.implementation.service.js';
import { AccountManagerService } from './services/account-manager.interface.service.js';

/**
 * NestJS wiring only; the account manager services themselves are
 * framework-independent, so dependencies are passed explicitly here.
 * Only the public contract is exported.
 */
@Module({
  imports: [AccountStateModule],
  providers: [
    {
      provide: AccountManagerInvariantsService,
      useFactory: (accountState: AccountStateService) =>
        new AccountManagerInvariantsServiceImpl(accountState),
      inject: [AccountStateService],
    },
    {
      provide: AccountManagerCreationService,
      useFactory: (
        invariants: AccountManagerInvariantsService,
        accountState: AccountStateService,
      ) => new AccountManagerCreationServiceImpl(invariants, accountState),
      inject: [AccountManagerInvariantsService, AccountStateService],
    },
    {
      provide: AccountManagerIdentityService,
      useFactory: (invariants: AccountManagerInvariantsService) =>
        new AccountManagerIdentityServiceImpl(invariants),
      inject: [AccountManagerInvariantsService],
    },
    {
      provide: AccountManagerInformationService,
      useFactory: (
        invariants: AccountManagerInvariantsService,
        accountStateTransition: AccountStateTransitionService,
      ) =>
        new AccountManagerInformationServiceImpl(
          invariants,
          accountStateTransition,
        ),
      inject: [AccountManagerInvariantsService, AccountStateTransitionService],
    },
    {
      provide: AccountManagerLifecyclePolicyService,
      useFactory: (invariants: AccountManagerInvariantsService) =>
        new AccountManagerLifecyclePolicyServiceImpl(invariants),
      inject: [AccountManagerInvariantsService],
    },
    {
      provide: AccountManagerLifecycleTransitionService,
      useFactory: (
        invariants: AccountManagerInvariantsService,
        accountStateTransition: AccountStateTransitionService,
      ) =>
        new AccountManagerLifecycleTransitionServiceImpl(
          invariants,
          accountStateTransition,
        ),
      inject: [AccountManagerInvariantsService, AccountStateTransitionService],
    },
    {
      provide: AccountManagerDeactivationService,
      useFactory: (lifecycle: AccountManagerLifecycleTransitionService) =>
        new AccountManagerDeactivationServiceImpl(lifecycle),
      inject: [AccountManagerLifecycleTransitionService],
    },
    {
      provide: AccountManagerReactivationService,
      useFactory: (lifecycle: AccountManagerLifecycleTransitionService) =>
        new AccountManagerReactivationServiceImpl(lifecycle),
      inject: [AccountManagerLifecycleTransitionService],
    },
    {
      provide: AccountManagerArchivalService,
      useFactory: (
        invariants: AccountManagerInvariantsService,
        lifecycle: AccountManagerLifecycleTransitionService,
      ) => new AccountManagerArchivalServiceImpl(invariants, lifecycle),
      inject: [
        AccountManagerInvariantsService,
        AccountManagerLifecycleTransitionService,
      ],
    },
    {
      provide: AccountManagerRetrievalService,
      useFactory: (invariants: AccountManagerInvariantsService) =>
        new AccountManagerRetrievalServiceImpl(invariants),
      inject: [AccountManagerInvariantsService],
    },
    {
      provide: AccountManagerEligibilityService,
      useFactory: (invariants: AccountManagerInvariantsService) =>
        new AccountManagerEligibilityServiceImpl(invariants),
      inject: [AccountManagerInvariantsService],
    },
    {
      provide: AccountManagerService,
      useFactory: (
        creation: AccountManagerCreationService,
        identity: AccountManagerIdentityService,
        information: AccountManagerInformationService,
        lifecyclePolicy: AccountManagerLifecyclePolicyService,
        deactivation: AccountManagerDeactivationService,
        reactivation: AccountManagerReactivationService,
        archival: AccountManagerArchivalService,
        retrieval: AccountManagerRetrievalService,
        eligibility: AccountManagerEligibilityService,
      ) =>
        new AccountManagerServiceImpl(
          creation,
          identity,
          information,
          lifecyclePolicy,
          deactivation,
          reactivation,
          archival,
          retrieval,
          eligibility,
        ),
      inject: [
        AccountManagerCreationService,
        AccountManagerIdentityService,
        AccountManagerInformationService,
        AccountManagerLifecyclePolicyService,
        AccountManagerDeactivationService,
        AccountManagerReactivationService,
        AccountManagerArchivalService,
        AccountManagerRetrievalService,
        AccountManagerEligibilityService,
      ],
    },
  ],
  exports: [AccountManagerService],
})
export class AccountManagerModule {}
