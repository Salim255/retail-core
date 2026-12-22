import { CardAmountValidationInput } from '../types/card-amount-validation-input.type.js';
import { CashAmountBreakdown } from '../types/cash-amount-breakdown.type.js';
import { PaymentAmountConsistencyInput } from '../types/payment-amount-consistency-input.type.js';
import { PaymentAmountCardValidationService } from './payment-amount-card-validation/payment-amount-card-validation.interface.service.js';
import { PaymentAmountCashCalculationService } from './payment-amount-cash-calculation/payment-amount-cash-calculation.interface.service.js';
import { PaymentAmountConsistencyService } from './payment-amount-consistency/payment-amount-consistency.interface.service.js';
import { PaymentAmountSufficiencyService } from './payment-amount-sufficiency/payment-amount-sufficiency.interface.service.js';
import { PaymentAmountValidationService } from './payment-amount-validation/payment-amount-validation.interface.service.js';
import { PaymentAmountValidatorService } from './payment-amount-validator.interface.service.js';

export class PaymentAmountValidatorServiceImpl extends PaymentAmountValidatorService {
  constructor(
    private readonly validation: PaymentAmountValidationService,
    private readonly sufficiency: PaymentAmountSufficiencyService,
    private readonly cashCalculation: PaymentAmountCashCalculationService,
    private readonly cardValidation: PaymentAmountCardValidationService,
    private readonly consistency: PaymentAmountConsistencyService,
  ) {
    super();
  }

  validateMonetaryAmount(amount: number): void {
    this.validation.validateMonetaryAmount(amount);
  }

  validateRequiredAmount(requiredAmount: number): void {
    this.validation.validateRequiredAmount(requiredAmount);
  }

  hasSufficientAmount(requiredAmount: number, providedAmount: number): boolean {
    return this.sufficiency.hasSufficientAmount(requiredAmount, providedAmount);
  }

  calculateOutstandingAmount(
    requiredAmount: number,
    providedAmount: number,
  ): number {
    return this.sufficiency.calculateOutstandingAmount(
      requiredAmount,
      providedAmount,
    );
  }

  calculateCashChange(requiredAmount: number, tenderedAmount: number): number {
    return this.cashCalculation.calculateCashChange(
      requiredAmount,
      tenderedAmount,
    );
  }

  calculateCashAmountBreakdown(
    requiredAmount: number,
    tenderedAmount: number,
  ): CashAmountBreakdown {
    return this.cashCalculation.calculateCashAmountBreakdown(
      requiredAmount,
      tenderedAmount,
    );
  }

  validateCardPaymentAmount(input: CardAmountValidationInput): void {
    this.cardValidation.validateCardPaymentAmount(input);
  }

  validatePaymentAmountConsistency(input: PaymentAmountConsistencyInput): void {
    this.consistency.validatePaymentAmountConsistency(input);
  }
}
