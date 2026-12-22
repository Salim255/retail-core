import { Module } from '@nestjs/common';
import { CheckoutManagerModule } from '../../seles/checkout-manager/checkout-manager.module.js';
import { CheckoutStateInvariantsService } from '../../seles/checkout-manager/services/checkout-state-invariants/checkout-state-invariants.interface.service.js';
import { PaymentLifecycleManagerModule } from '../payment-lifecycle-manager/payment-lifecycle-manager.module.js';
import { PaymentLifecycleManagerService } from '../payment-lifecycle-manager/services/payment-lifecycle-manager.interface.service.js';
import { PaymentManagerModule } from '../payment-manager/payment-manager.module.js';
import { PaymentManagerService } from '../payment-manager/services/payment-manager.interface.service.js';
import { PaymentMethodHandlerModule } from '../payment-method-handler/payment-method-handler.module.js';
import { PaymentMethodHandlerService } from '../payment-method-handler/services/payment-method-handler.interface.service.js';
import { PaymentStateModule } from '../payment-state/payment-state.module.js';
import { PaymentStateService } from '../payment-state/services/payment-state.interface.service.js';
import { PaymentProcessorCheckoutAssessmentServiceImpl } from './services/payment-processor-checkout-assessment/payment-processor-checkout-assessment.implementation.service.js';
import { PaymentProcessorCheckoutAssessmentService } from './services/payment-processor-checkout-assessment/payment-processor-checkout-assessment.interface.service.js';
import { PaymentProcessorExecutionEligibilityServiceImpl } from './services/payment-processor-execution-eligibility/payment-processor-execution-eligibility.implementation.service.js';
import { PaymentProcessorExecutionEligibilityService } from './services/payment-processor-execution-eligibility/payment-processor-execution-eligibility.interface.service.js';
import { PaymentProcessorExecutionStartServiceImpl } from './services/payment-processor-execution-start/payment-processor-execution-start.implementation.service.js';
import { PaymentProcessorExecutionStartService } from './services/payment-processor-execution-start/payment-processor-execution-start.interface.service.js';
import { PaymentProcessorInvariantsServiceImpl } from './services/payment-processor-invariants/payment-processor-invariants.implementation.service.js';
import { PaymentProcessorInvariantsService } from './services/payment-processor-invariants/payment-processor-invariants.interface.service.js';
import { PaymentProcessorOutcomeProcessingServiceImpl } from './services/payment-processor-outcome-processing/payment-processor-outcome-processing.implementation.service.js';
import { PaymentProcessorOutcomeProcessingService } from './services/payment-processor-outcome-processing/payment-processor-outcome-processing.interface.service.js';
import { PaymentProcessorOutcomeRoutingServiceImpl } from './services/payment-processor-outcome-routing/payment-processor-outcome-routing.implementation.service.js';
import { PaymentProcessorOutcomeRoutingService } from './services/payment-processor-outcome-routing/payment-processor-outcome-routing.interface.service.js';
import { PaymentProcessorRetryProtectionServiceImpl } from './services/payment-processor-retry-protection/payment-processor-retry-protection.implementation.service.js';
import { PaymentProcessorRetryProtectionService } from './services/payment-processor-retry-protection/payment-processor-retry-protection.interface.service.js';
import { PaymentProcessorUncertaintyResolutionServiceImpl } from './services/payment-processor-uncertainty-resolution/payment-processor-uncertainty-resolution.implementation.service.js';
import { PaymentProcessorUncertaintyResolutionService } from './services/payment-processor-uncertainty-resolution/payment-processor-uncertainty-resolution.interface.service.js';
import { PaymentProcessorServiceImpl } from './services/payment-processor.implementation.service.js';
import { PaymentProcessorService } from './services/payment-processor.interface.service.js';

/**
 * NestJS wiring only; the payment processor services themselves are
 * framework-independent, so dependencies are passed explicitly here.
 * Only the public contract is exported.
 */
@Module({
  imports: [
    PaymentStateModule,
    PaymentManagerModule,
    PaymentMethodHandlerModule,
    PaymentLifecycleManagerModule,
    CheckoutManagerModule,
  ],
  providers: [
    {
      provide: PaymentProcessorInvariantsService,
      useFactory: (
        paymentState: PaymentStateService,
        paymentManager: PaymentManagerService,
        paymentLifecycle: PaymentLifecycleManagerService,
        checkoutStateInvariants: CheckoutStateInvariantsService,
      ) =>
        new PaymentProcessorInvariantsServiceImpl(
          paymentState,
          paymentManager,
          paymentLifecycle,
          checkoutStateInvariants,
        ),
      inject: [
        PaymentStateService,
        PaymentManagerService,
        PaymentLifecycleManagerService,
        CheckoutStateInvariantsService,
      ],
    },
    {
      provide: PaymentProcessorRetryProtectionService,
      useFactory: (
        invariants: PaymentProcessorInvariantsService,
        paymentManager: PaymentManagerService,
      ) =>
        new PaymentProcessorRetryProtectionServiceImpl(
          invariants,
          paymentManager,
        ),
      inject: [PaymentProcessorInvariantsService, PaymentManagerService],
    },
    {
      provide: PaymentProcessorExecutionEligibilityService,
      useFactory: (
        invariants: PaymentProcessorInvariantsService,
        paymentManager: PaymentManagerService,
      ) =>
        new PaymentProcessorExecutionEligibilityServiceImpl(
          invariants,
          paymentManager,
        ),
      inject: [PaymentProcessorInvariantsService, PaymentManagerService],
    },
    {
      provide: PaymentProcessorOutcomeRoutingService,
      useFactory: (
        invariants: PaymentProcessorInvariantsService,
        paymentLifecycle: PaymentLifecycleManagerService,
      ) =>
        new PaymentProcessorOutcomeRoutingServiceImpl(
          invariants,
          paymentLifecycle,
        ),
      inject: [
        PaymentProcessorInvariantsService,
        PaymentLifecycleManagerService,
      ],
    },
    {
      provide: PaymentProcessorExecutionStartService,
      useFactory: (
        invariants: PaymentProcessorInvariantsService,
        executionEligibility: PaymentProcessorExecutionEligibilityService,
        retryProtection: PaymentProcessorRetryProtectionService,
        paymentLifecycle: PaymentLifecycleManagerService,
      ) =>
        new PaymentProcessorExecutionStartServiceImpl(
          invariants,
          executionEligibility,
          retryProtection,
          paymentLifecycle,
        ),
      inject: [
        PaymentProcessorInvariantsService,
        PaymentProcessorExecutionEligibilityService,
        PaymentProcessorRetryProtectionService,
        PaymentLifecycleManagerService,
      ],
    },
    {
      provide: PaymentProcessorOutcomeProcessingService,
      useFactory: (
        invariants: PaymentProcessorInvariantsService,
        paymentMethodHandler: PaymentMethodHandlerService,
        outcomeRouting: PaymentProcessorOutcomeRoutingService,
      ) =>
        new PaymentProcessorOutcomeProcessingServiceImpl(
          invariants,
          paymentMethodHandler,
          outcomeRouting,
        ),
      inject: [
        PaymentProcessorInvariantsService,
        PaymentMethodHandlerService,
        PaymentProcessorOutcomeRoutingService,
      ],
    },
    {
      provide: PaymentProcessorUncertaintyResolutionService,
      useFactory: (
        invariants: PaymentProcessorInvariantsService,
        paymentMethodHandler: PaymentMethodHandlerService,
        outcomeRouting: PaymentProcessorOutcomeRoutingService,
      ) =>
        new PaymentProcessorUncertaintyResolutionServiceImpl(
          invariants,
          paymentMethodHandler,
          outcomeRouting,
        ),
      inject: [
        PaymentProcessorInvariantsService,
        PaymentMethodHandlerService,
        PaymentProcessorOutcomeRoutingService,
      ],
    },
    {
      provide: PaymentProcessorCheckoutAssessmentService,
      useFactory: (
        invariants: PaymentProcessorInvariantsService,
        paymentManager: PaymentManagerService,
        retryProtection: PaymentProcessorRetryProtectionService,
      ) =>
        new PaymentProcessorCheckoutAssessmentServiceImpl(
          invariants,
          paymentManager,
          retryProtection,
        ),
      inject: [
        PaymentProcessorInvariantsService,
        PaymentManagerService,
        PaymentProcessorRetryProtectionService,
      ],
    },
    {
      provide: PaymentProcessorService,
      useFactory: (
        executionStart: PaymentProcessorExecutionStartService,
        outcomeProcessing: PaymentProcessorOutcomeProcessingService,
        uncertaintyResolution: PaymentProcessorUncertaintyResolutionService,
        checkoutAssessment: PaymentProcessorCheckoutAssessmentService,
      ) =>
        new PaymentProcessorServiceImpl(
          executionStart,
          outcomeProcessing,
          uncertaintyResolution,
          checkoutAssessment,
        ),
      inject: [
        PaymentProcessorExecutionStartService,
        PaymentProcessorOutcomeProcessingService,
        PaymentProcessorUncertaintyResolutionService,
        PaymentProcessorCheckoutAssessmentService,
      ],
    },
  ],
  exports: [PaymentProcessorService],
})
export class PaymentProcessorModule {}
