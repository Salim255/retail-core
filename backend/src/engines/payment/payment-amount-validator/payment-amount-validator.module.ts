import { Module } from '@nestjs/common';
import { PaymentAmountCardValidationServiceImpl } from './services/payment-amount-card-validation/payment-amount-card-validation.implementation.service.js';
import { PaymentAmountCardValidationService } from './services/payment-amount-card-validation/payment-amount-card-validation.interface.service.js';
import { PaymentAmountCashCalculationServiceImpl } from './services/payment-amount-cash-calculation/payment-amount-cash-calculation.implementation.service.js';
import { PaymentAmountCashCalculationService } from './services/payment-amount-cash-calculation/payment-amount-cash-calculation.interface.service.js';
import { PaymentAmountConsistencyServiceImpl } from './services/payment-amount-consistency/payment-amount-consistency.implementation.service.js';
import { PaymentAmountConsistencyService } from './services/payment-amount-consistency/payment-amount-consistency.interface.service.js';
import { PaymentAmountInvariantsServiceImpl } from './services/payment-amount-invariants/payment-amount-invariants.implementation.service.js';
import { PaymentAmountInvariantsService } from './services/payment-amount-invariants/payment-amount-invariants.interface.service.js';
import { PaymentAmountSufficiencyServiceImpl } from './services/payment-amount-sufficiency/payment-amount-sufficiency.implementation.service.js';
import { PaymentAmountSufficiencyService } from './services/payment-amount-sufficiency/payment-amount-sufficiency.interface.service.js';
import { PaymentAmountValidationServiceImpl } from './services/payment-amount-validation/payment-amount-validation.implementation.service.js';
import { PaymentAmountValidationService } from './services/payment-amount-validation/payment-amount-validation.interface.service.js';
import { PaymentAmountValidatorServiceImpl } from './services/payment-amount-validator.implementation.service.js';
import { PaymentAmountValidatorService } from './services/payment-amount-validator.interface.service.js';

const withInvariantsAndValidation = [
  PaymentAmountInvariantsService,
  PaymentAmountValidationService,
];

/**
 * NestJS wiring only; the payment amount validator services themselves
 * are framework-independent, so dependencies are passed explicitly here.
 * It depends on no other module: Payment State and the Payment Method
 * Handler import it. Only the public contract is exported.
 */
@Module({
  providers: [
    {
      provide: PaymentAmountInvariantsService,
      useClass: PaymentAmountInvariantsServiceImpl,
    },
    {
      provide: PaymentAmountValidationService,
      useFactory: (invariants: PaymentAmountInvariantsService) =>
        new PaymentAmountValidationServiceImpl(invariants),
      inject: [PaymentAmountInvariantsService],
    },
    {
      provide: PaymentAmountSufficiencyService,
      useFactory: (
        invariants: PaymentAmountInvariantsService,
        validation: PaymentAmountValidationService,
      ) => new PaymentAmountSufficiencyServiceImpl(invariants, validation),
      inject: withInvariantsAndValidation,
    },
    {
      provide: PaymentAmountCashCalculationService,
      useFactory: (
        invariants: PaymentAmountInvariantsService,
        validation: PaymentAmountValidationService,
      ) => new PaymentAmountCashCalculationServiceImpl(invariants, validation),
      inject: withInvariantsAndValidation,
    },
    {
      provide: PaymentAmountCardValidationService,
      useFactory: (
        invariants: PaymentAmountInvariantsService,
        validation: PaymentAmountValidationService,
      ) => new PaymentAmountCardValidationServiceImpl(invariants, validation),
      inject: withInvariantsAndValidation,
    },
    {
      provide: PaymentAmountConsistencyService,
      useFactory: (
        invariants: PaymentAmountInvariantsService,
        validation: PaymentAmountValidationService,
      ) => new PaymentAmountConsistencyServiceImpl(invariants, validation),
      inject: withInvariantsAndValidation,
    },
    {
      provide: PaymentAmountValidatorService,
      useFactory: (
        validation: PaymentAmountValidationService,
        sufficiency: PaymentAmountSufficiencyService,
        cashCalculation: PaymentAmountCashCalculationService,
        cardValidation: PaymentAmountCardValidationService,
        consistency: PaymentAmountConsistencyService,
      ) =>
        new PaymentAmountValidatorServiceImpl(
          validation,
          sufficiency,
          cashCalculation,
          cardValidation,
          consistency,
        ),
      inject: [
        PaymentAmountValidationService,
        PaymentAmountSufficiencyService,
        PaymentAmountCashCalculationService,
        PaymentAmountCardValidationService,
        PaymentAmountConsistencyService,
      ],
    },
  ],
  exports: [PaymentAmountValidatorService],
})
export class PaymentAmountValidatorModule {}
