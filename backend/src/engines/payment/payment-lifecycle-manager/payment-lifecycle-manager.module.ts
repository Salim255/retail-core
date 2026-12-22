import { Module } from '@nestjs/common';
import { PaymentAmountValidatorModule } from '../payment-amount-validator/payment-amount-validator.module.js';
import { PaymentAmountValidatorService } from '../payment-amount-validator/services/payment-amount-validator.interface.service.js';
import { PaymentStateModule } from '../payment-state/payment-state.module.js';
import { PaymentStateTransitionService } from '../payment-state/services/payment-state-transition/payment-state-transition.interface.service.js';
import { PaymentStateService } from '../payment-state/services/payment-state.interface.service.js';
import { PaymentLifecycleCancellationServiceImpl } from './services/payment-lifecycle-cancellation/payment-lifecycle-cancellation.implementation.service.js';
import { PaymentLifecycleCancellationService } from './services/payment-lifecycle-cancellation/payment-lifecycle-cancellation.interface.service.js';
import { PaymentLifecycleEligibilityServiceImpl } from './services/payment-lifecycle-eligibility/payment-lifecycle-eligibility.implementation.service.js';
import { PaymentLifecycleEligibilityService } from './services/payment-lifecycle-eligibility/payment-lifecycle-eligibility.interface.service.js';
import { PaymentLifecycleFailureServiceImpl } from './services/payment-lifecycle-failure/payment-lifecycle-failure.implementation.service.js';
import { PaymentLifecycleFailureService } from './services/payment-lifecycle-failure/payment-lifecycle-failure.interface.service.js';
import { PaymentLifecycleInvariantsServiceImpl } from './services/payment-lifecycle-invariants/payment-lifecycle-invariants.implementation.service.js';
import { PaymentLifecycleInvariantsService } from './services/payment-lifecycle-invariants/payment-lifecycle-invariants.interface.service.js';
import { PaymentLifecycleManagerServiceImpl } from './services/payment-lifecycle-manager.implementation.service.js';
import { PaymentLifecycleManagerService } from './services/payment-lifecycle-manager.interface.service.js';
import { PaymentLifecycleProcessingStartServiceImpl } from './services/payment-lifecycle-processing-start/payment-lifecycle-processing-start.implementation.service.js';
import { PaymentLifecycleProcessingStartService } from './services/payment-lifecycle-processing-start/payment-lifecycle-processing-start.interface.service.js';
import { PaymentLifecycleResultValidationServiceImpl } from './services/payment-lifecycle-result-validation/payment-lifecycle-result-validation.implementation.service.js';
import { PaymentLifecycleResultValidationService } from './services/payment-lifecycle-result-validation/payment-lifecycle-result-validation.interface.service.js';
import { PaymentLifecycleSuccessServiceImpl } from './services/payment-lifecycle-success/payment-lifecycle-success.implementation.service.js';
import { PaymentLifecycleSuccessService } from './services/payment-lifecycle-success/payment-lifecycle-success.interface.service.js';
import { PaymentLifecycleTransitionServiceImpl } from './services/payment-lifecycle-transition/payment-lifecycle-transition.implementation.service.js';
import { PaymentLifecycleTransitionService } from './services/payment-lifecycle-transition/payment-lifecycle-transition.interface.service.js';
import { PaymentLifecycleUncertaintyServiceImpl } from './services/payment-lifecycle-uncertainty/payment-lifecycle-uncertainty.implementation.service.js';
import { PaymentLifecycleUncertaintyService } from './services/payment-lifecycle-uncertainty/payment-lifecycle-uncertainty.interface.service.js';

const withTransitionAndResultValidation = [
  PaymentLifecycleTransitionService,
  PaymentLifecycleResultValidationService,
];

/**
 * NestJS wiring only; the payment lifecycle services themselves are
 * framework-independent, so dependencies are passed explicitly here.
 * Only the public contract is exported.
 */
@Module({
  imports: [PaymentStateModule, PaymentAmountValidatorModule],
  providers: [
    {
      provide: PaymentLifecycleInvariantsService,
      useFactory: (
        paymentState: PaymentStateService,
        paymentAmounts: PaymentAmountValidatorService,
      ) =>
        new PaymentLifecycleInvariantsServiceImpl(paymentState, paymentAmounts),
      inject: [PaymentStateService, PaymentAmountValidatorService],
    },
    {
      provide: PaymentLifecycleTransitionService,
      useFactory: (
        invariants: PaymentLifecycleInvariantsService,
        paymentStateTransition: PaymentStateTransitionService,
      ) =>
        new PaymentLifecycleTransitionServiceImpl(
          invariants,
          paymentStateTransition,
        ),
      inject: [
        PaymentLifecycleInvariantsService,
        PaymentStateTransitionService,
      ],
    },
    {
      provide: PaymentLifecycleResultValidationService,
      useFactory: (invariants: PaymentLifecycleInvariantsService) =>
        new PaymentLifecycleResultValidationServiceImpl(invariants),
      inject: [PaymentLifecycleInvariantsService],
    },
    {
      provide: PaymentLifecycleProcessingStartService,
      useFactory: (transition: PaymentLifecycleTransitionService) =>
        new PaymentLifecycleProcessingStartServiceImpl(transition),
      inject: [PaymentLifecycleTransitionService],
    },
    {
      provide: PaymentLifecycleSuccessService,
      useFactory: (
        transition: PaymentLifecycleTransitionService,
        resultValidation: PaymentLifecycleResultValidationService,
      ) => new PaymentLifecycleSuccessServiceImpl(transition, resultValidation),
      inject: withTransitionAndResultValidation,
    },
    {
      provide: PaymentLifecycleFailureService,
      useFactory: (
        transition: PaymentLifecycleTransitionService,
        resultValidation: PaymentLifecycleResultValidationService,
      ) => new PaymentLifecycleFailureServiceImpl(transition, resultValidation),
      inject: withTransitionAndResultValidation,
    },
    {
      provide: PaymentLifecycleUncertaintyService,
      useFactory: (
        transition: PaymentLifecycleTransitionService,
        resultValidation: PaymentLifecycleResultValidationService,
      ) =>
        new PaymentLifecycleUncertaintyServiceImpl(
          transition,
          resultValidation,
        ),
      inject: withTransitionAndResultValidation,
    },
    {
      provide: PaymentLifecycleCancellationService,
      useFactory: (transition: PaymentLifecycleTransitionService) =>
        new PaymentLifecycleCancellationServiceImpl(transition),
      inject: [PaymentLifecycleTransitionService],
    },
    {
      provide: PaymentLifecycleEligibilityService,
      useFactory: (invariants: PaymentLifecycleInvariantsService) =>
        new PaymentLifecycleEligibilityServiceImpl(invariants),
      inject: [PaymentLifecycleInvariantsService],
    },
    {
      provide: PaymentLifecycleManagerService,
      useFactory: (
        processingStart: PaymentLifecycleProcessingStartService,
        success: PaymentLifecycleSuccessService,
        failure: PaymentLifecycleFailureService,
        uncertainty: PaymentLifecycleUncertaintyService,
        cancellation: PaymentLifecycleCancellationService,
        eligibility: PaymentLifecycleEligibilityService,
      ) =>
        new PaymentLifecycleManagerServiceImpl(
          processingStart,
          success,
          failure,
          uncertainty,
          cancellation,
          eligibility,
        ),
      inject: [
        PaymentLifecycleProcessingStartService,
        PaymentLifecycleSuccessService,
        PaymentLifecycleFailureService,
        PaymentLifecycleUncertaintyService,
        PaymentLifecycleCancellationService,
        PaymentLifecycleEligibilityService,
      ],
    },
  ],
  exports: [PaymentLifecycleManagerService],
})
export class PaymentLifecycleManagerModule {}
