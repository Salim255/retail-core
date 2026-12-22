import { Module } from '@nestjs/common';
import { PaymentAmountValidatorModule } from '../payment-amount-validator/payment-amount-validator.module.js';
import { PaymentAmountValidatorService } from '../payment-amount-validator/services/payment-amount-validator.interface.service.js';
import { PaymentStateCreationServiceImpl } from './services/payment-state-creation/payment-state-creation.implementation.service.js';
import { PaymentStateCreationService } from './services/payment-state-creation/payment-state-creation.interface.service.js';
import { PaymentStateIdentityServiceImpl } from './services/payment-state-identity/payment-state-identity.implementation.service.js';
import { PaymentStateIdentityService } from './services/payment-state-identity/payment-state-identity.interface.service.js';
import { PaymentStateInvariantsServiceImpl } from './services/payment-state-invariants/payment-state-invariants.implementation.service.js';
import { PaymentStateInvariantsService } from './services/payment-state-invariants/payment-state-invariants.interface.service.js';
import { PaymentStateTransitionServiceImpl } from './services/payment-state-transition/payment-state-transition.implementation.service.js';
import { PaymentStateTransitionService } from './services/payment-state-transition/payment-state-transition.interface.service.js';
import { PaymentStateServiceImpl } from './services/payment-state.implementation.service.js';
import { PaymentStateService } from './services/payment-state.interface.service.js';

/**
 * NestJS wiring only; the payment state services themselves are
 * framework-independent, so dependencies are passed explicitly here.
 * Monetary rules come from the Payment Amount Validator.
 * Exports the public contract, plus the transition for the other
 * components of the Payment Engine.
 */
@Module({
  imports: [PaymentAmountValidatorModule],
  providers: [
    {
      provide: PaymentStateInvariantsService,
      useFactory: (paymentAmounts: PaymentAmountValidatorService) =>
        new PaymentStateInvariantsServiceImpl(paymentAmounts),
      inject: [PaymentAmountValidatorService],
    },
    {
      provide: PaymentStateCreationService,
      useFactory: (invariants: PaymentStateInvariantsService) =>
        new PaymentStateCreationServiceImpl(invariants),
      inject: [PaymentStateInvariantsService],
    },
    {
      provide: PaymentStateIdentityService,
      useFactory: (invariants: PaymentStateInvariantsService) =>
        new PaymentStateIdentityServiceImpl(invariants),
      inject: [PaymentStateInvariantsService],
    },
    {
      provide: PaymentStateTransitionService,
      useFactory: (invariants: PaymentStateInvariantsService) =>
        new PaymentStateTransitionServiceImpl(invariants),
      inject: [PaymentStateInvariantsService],
    },
    {
      provide: PaymentStateService,
      useFactory: (
        invariants: PaymentStateInvariantsService,
        creation: PaymentStateCreationService,
        identity: PaymentStateIdentityService,
      ) => new PaymentStateServiceImpl(invariants, creation, identity),
      inject: [
        PaymentStateInvariantsService,
        PaymentStateCreationService,
        PaymentStateIdentityService,
      ],
    },
  ],
  exports: [PaymentStateService, PaymentStateTransitionService],
})
export class PaymentStateModule {}
