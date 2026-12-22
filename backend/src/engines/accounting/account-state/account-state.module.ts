import { Module } from '@nestjs/common';
import { AccountStateBalanceSideServiceImpl } from './services/account-state-balance-side/account-state-balance-side.implementation.service.js';
import { AccountStateBalanceSideService } from './services/account-state-balance-side/account-state-balance-side.interface.service.js';
import { AccountStateCreationServiceImpl } from './services/account-state-creation/account-state-creation.implementation.service.js';
import { AccountStateCreationService } from './services/account-state-creation/account-state-creation.interface.service.js';
import { AccountStateIdentityServiceImpl } from './services/account-state-identity/account-state-identity.implementation.service.js';
import { AccountStateIdentityService } from './services/account-state-identity/account-state-identity.interface.service.js';
import { AccountStateInvariantsServiceImpl } from './services/account-state-invariants/account-state-invariants.implementation.service.js';
import { AccountStateInvariantsService } from './services/account-state-invariants/account-state-invariants.interface.service.js';
import { AccountStateTransitionServiceImpl } from './services/account-state-transition/account-state-transition.implementation.service.js';
import { AccountStateTransitionService } from './services/account-state-transition/account-state-transition.interface.service.js';
import { AccountStateServiceImpl } from './services/account-state.implementation.service.js';
import { AccountStateService } from './services/account-state.interface.service.js';

/**
 * NestJS wiring only; the account state services themselves are
 * framework-independent, so dependencies are passed explicitly here.
 * Exports the public contract, plus the transition for the Account
 * Manager.
 */
@Module({
  providers: [
    {
      provide: AccountStateInvariantsService,
      useFactory: () => new AccountStateInvariantsServiceImpl(),
    },
    {
      provide: AccountStateCreationService,
      useFactory: (invariants: AccountStateInvariantsService) =>
        new AccountStateCreationServiceImpl(invariants),
      inject: [AccountStateInvariantsService],
    },
    {
      provide: AccountStateIdentityService,
      useFactory: (invariants: AccountStateInvariantsService) =>
        new AccountStateIdentityServiceImpl(invariants),
      inject: [AccountStateInvariantsService],
    },
    {
      provide: AccountStateBalanceSideService,
      useFactory: (invariants: AccountStateInvariantsService) =>
        new AccountStateBalanceSideServiceImpl(invariants),
      inject: [AccountStateInvariantsService],
    },
    {
      provide: AccountStateTransitionService,
      useFactory: (invariants: AccountStateInvariantsService) =>
        new AccountStateTransitionServiceImpl(invariants),
      inject: [AccountStateInvariantsService],
    },
    {
      provide: AccountStateService,
      useFactory: (
        invariants: AccountStateInvariantsService,
        creation: AccountStateCreationService,
        identity: AccountStateIdentityService,
        balanceSide: AccountStateBalanceSideService,
      ) =>
        new AccountStateServiceImpl(
          invariants,
          creation,
          identity,
          balanceSide,
        ),
      inject: [
        AccountStateInvariantsService,
        AccountStateCreationService,
        AccountStateIdentityService,
        AccountStateBalanceSideService,
      ],
    },
  ],
  exports: [AccountStateService, AccountStateTransitionService],
})
export class AccountStateModule {}
