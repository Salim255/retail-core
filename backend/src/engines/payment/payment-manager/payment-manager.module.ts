import { Module } from '@nestjs/common';
import { CheckoutManagerModule } from '../../seles/checkout-manager/checkout-manager.module.js';
import { CheckoutStateInvariantsService } from '../../seles/checkout-manager/services/checkout-state-invariants/checkout-state-invariants.interface.service.js';
import { SalePricingCalculatorModule } from '../../seles/sale-pricing-calculator/sale-pricing-calculator.module.js';
import { SalePricingCalculatorService } from '../../seles/sale-pricing-calculator/services/sale-pricing-calculator.interface.service.js';
import { SaleStateModule } from '../../seles/sale-state/sale-state.module.js';
import { SaleStateService } from '../../seles/sale-state/services/sale-state.interface.service.js';
import { PaymentLifecycleManagerModule } from '../payment-lifecycle-manager/payment-lifecycle-manager.module.js';
import { PaymentLifecycleManagerService } from '../payment-lifecycle-manager/services/payment-lifecycle-manager.interface.service.js';
import { PaymentStateModule } from '../payment-state/payment-state.module.js';
import { PaymentStateService } from '../payment-state/services/payment-state.interface.service.js';
import { PaymentAttemptValidationServiceImpl } from './services/payment-attempt-validation/payment-attempt-validation.implementation.service.js';
import { PaymentAttemptValidationService } from './services/payment-attempt-validation/payment-attempt-validation.interface.service.js';
import { PaymentCheckoutEligibilityServiceImpl } from './services/payment-checkout-eligibility/payment-checkout-eligibility.implementation.service.js';
import { PaymentCheckoutEligibilityService } from './services/payment-checkout-eligibility/payment-checkout-eligibility.interface.service.js';
import { PaymentCreationServiceImpl } from './services/payment-creation/payment-creation.implementation.service.js';
import { PaymentCreationService } from './services/payment-creation/payment-creation.interface.service.js';
import { PaymentIdValidationServiceImpl } from './services/payment-id-validation/payment-id-validation.implementation.service.js';
import { PaymentIdValidationService } from './services/payment-id-validation/payment-id-validation.interface.service.js';
import { PaymentManagerInvariantsServiceImpl } from './services/payment-manager-invariants/payment-manager-invariants.implementation.service.js';
import { PaymentManagerInvariantsService } from './services/payment-manager-invariants/payment-manager-invariants.interface.service.js';
import { PaymentManagerServiceImpl } from './services/payment-manager.implementation.service.js';
import { PaymentManagerService } from './services/payment-manager.interface.service.js';
import { PaymentRetrievalServiceImpl } from './services/payment-retrieval/payment-retrieval.implementation.service.js';
import { PaymentRetrievalService } from './services/payment-retrieval/payment-retrieval.interface.service.js';

/**
 * NestJS wiring only; the payment manager services themselves are
 * framework-independent, so dependencies are passed explicitly here.
 * Only the public contract is exported.
 */
@Module({
  imports: [
    PaymentStateModule,
    SaleStateModule,
    SalePricingCalculatorModule,
    CheckoutManagerModule,
    PaymentLifecycleManagerModule,
  ],
  providers: [
    {
      provide: PaymentManagerInvariantsService,
      useFactory: (
        paymentState: PaymentStateService,
        saleState: SaleStateService,
        checkoutStateInvariants: CheckoutStateInvariantsService,
        salePricing: SalePricingCalculatorService,
        paymentLifecycle: PaymentLifecycleManagerService,
      ) =>
        new PaymentManagerInvariantsServiceImpl(
          paymentState,
          saleState,
          checkoutStateInvariants,
          salePricing,
          paymentLifecycle,
        ),
      inject: [
        PaymentStateService,
        SaleStateService,
        CheckoutStateInvariantsService,
        SalePricingCalculatorService,
        PaymentLifecycleManagerService,
      ],
    },
    {
      provide: PaymentIdValidationService,
      useFactory: (invariants: PaymentManagerInvariantsService) =>
        new PaymentIdValidationServiceImpl(invariants),
      inject: [PaymentManagerInvariantsService],
    },
    {
      provide: PaymentCheckoutEligibilityService,
      useFactory: (invariants: PaymentManagerInvariantsService) =>
        new PaymentCheckoutEligibilityServiceImpl(invariants),
      inject: [PaymentManagerInvariantsService],
    },
    {
      provide: PaymentAttemptValidationService,
      useFactory: (invariants: PaymentManagerInvariantsService) =>
        new PaymentAttemptValidationServiceImpl(invariants),
      inject: [PaymentManagerInvariantsService],
    },
    {
      provide: PaymentRetrievalService,
      useFactory: (invariants: PaymentManagerInvariantsService) =>
        new PaymentRetrievalServiceImpl(invariants),
      inject: [PaymentManagerInvariantsService],
    },
    {
      provide: PaymentCreationService,
      useFactory: (
        invariants: PaymentManagerInvariantsService,
        checkoutEligibility: PaymentCheckoutEligibilityService,
        paymentIdValidation: PaymentIdValidationService,
        attemptValidation: PaymentAttemptValidationService,
        paymentState: PaymentStateService,
      ) =>
        new PaymentCreationServiceImpl(
          invariants,
          checkoutEligibility,
          paymentIdValidation,
          attemptValidation,
          paymentState,
        ),
      inject: [
        PaymentManagerInvariantsService,
        PaymentCheckoutEligibilityService,
        PaymentIdValidationService,
        PaymentAttemptValidationService,
        PaymentStateService,
      ],
    },
    {
      provide: PaymentManagerService,
      useFactory: (
        creation: PaymentCreationService,
        retrieval: PaymentRetrievalService,
        checkoutEligibility: PaymentCheckoutEligibilityService,
        attemptValidation: PaymentAttemptValidationService,
      ) =>
        new PaymentManagerServiceImpl(
          creation,
          retrieval,
          checkoutEligibility,
          attemptValidation,
        ),
      inject: [
        PaymentCreationService,
        PaymentRetrievalService,
        PaymentCheckoutEligibilityService,
        PaymentAttemptValidationService,
      ],
    },
  ],
  exports: [PaymentManagerService],
})
export class PaymentManagerModule {}
