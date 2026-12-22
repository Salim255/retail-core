import { Module } from '@nestjs/common';
import { PaymentAmountValidatorModule } from '../payment-amount-validator/payment-amount-validator.module.js';
import { PaymentAmountValidatorService } from '../payment-amount-validator/services/payment-amount-validator.interface.service.js';
import { PaymentStateModule } from '../payment-state/payment-state.module.js';
import { PaymentStateService } from '../payment-state/services/payment-state.interface.service.js';
import { PaymentMethodCardHandlingServiceImpl } from './services/payment-method-card-handling/payment-method-card-handling.implementation.service.js';
import { PaymentMethodCardHandlingService } from './services/payment-method-card-handling/payment-method-card-handling.interface.service.js';
import { PaymentMethodCashHandlingServiceImpl } from './services/payment-method-cash-handling/payment-method-cash-handling.implementation.service.js';
import { PaymentMethodCashHandlingService } from './services/payment-method-cash-handling/payment-method-cash-handling.interface.service.js';
import { PaymentMethodHandlerServiceImpl } from './services/payment-method-handler.implementation.service.js';
import { PaymentMethodHandlerService } from './services/payment-method-handler.interface.service.js';
import { PaymentMethodInvariantsServiceImpl } from './services/payment-method-invariants/payment-method-invariants.implementation.service.js';
import { PaymentMethodInvariantsService } from './services/payment-method-invariants/payment-method-invariants.interface.service.js';
import { PaymentMethodResultNormalizationServiceImpl } from './services/payment-method-result-normalization/payment-method-result-normalization.implementation.service.js';
import { PaymentMethodResultNormalizationService } from './services/payment-method-result-normalization/payment-method-result-normalization.interface.service.js';
import { PaymentMethodSelectionServiceImpl } from './services/payment-method-selection/payment-method-selection.implementation.service.js';
import { PaymentMethodSelectionService } from './services/payment-method-selection/payment-method-selection.interface.service.js';

/**
 * NestJS wiring only; the payment method handler services themselves are
 * framework-independent, so dependencies are passed explicitly here.
 * Only the public contract is exported.
 */
@Module({
  imports: [PaymentStateModule, PaymentAmountValidatorModule],
  providers: [
    {
      provide: PaymentMethodInvariantsService,
      useFactory: (
        paymentState: PaymentStateService,
        paymentAmounts: PaymentAmountValidatorService,
      ) => new PaymentMethodInvariantsServiceImpl(paymentState, paymentAmounts),
      inject: [PaymentStateService, PaymentAmountValidatorService],
    },
    {
      provide: PaymentMethodResultNormalizationService,
      useFactory: (invariants: PaymentMethodInvariantsService) =>
        new PaymentMethodResultNormalizationServiceImpl(invariants),
      inject: [PaymentMethodInvariantsService],
    },
    {
      provide: PaymentMethodCashHandlingService,
      useFactory: (
        invariants: PaymentMethodInvariantsService,
        normalization: PaymentMethodResultNormalizationService,
        paymentAmounts: PaymentAmountValidatorService,
      ) =>
        new PaymentMethodCashHandlingServiceImpl(
          invariants,
          normalization,
          paymentAmounts,
        ),
      inject: [
        PaymentMethodInvariantsService,
        PaymentMethodResultNormalizationService,
        PaymentAmountValidatorService,
      ],
    },
    {
      provide: PaymentMethodCardHandlingService,
      useFactory: (
        invariants: PaymentMethodInvariantsService,
        normalization: PaymentMethodResultNormalizationService,
      ) => new PaymentMethodCardHandlingServiceImpl(invariants, normalization),
      inject: [
        PaymentMethodInvariantsService,
        PaymentMethodResultNormalizationService,
      ],
    },
    {
      provide: PaymentMethodSelectionService,
      useFactory: (
        invariants: PaymentMethodInvariantsService,
        cashHandling: PaymentMethodCashHandlingService,
        cardHandling: PaymentMethodCardHandlingService,
      ) =>
        new PaymentMethodSelectionServiceImpl(
          invariants,
          cashHandling,
          cardHandling,
        ),
      inject: [
        PaymentMethodInvariantsService,
        PaymentMethodCashHandlingService,
        PaymentMethodCardHandlingService,
      ],
    },
    {
      provide: PaymentMethodHandlerService,
      useFactory: (
        selection: PaymentMethodSelectionService,
        cashHandling: PaymentMethodCashHandlingService,
        cardHandling: PaymentMethodCardHandlingService,
      ) =>
        new PaymentMethodHandlerServiceImpl(
          selection,
          cashHandling,
          cardHandling,
        ),
      inject: [
        PaymentMethodSelectionService,
        PaymentMethodCashHandlingService,
        PaymentMethodCardHandlingService,
      ],
    },
  ],
  exports: [PaymentMethodHandlerService],
})
export class PaymentMethodHandlerModule {}
