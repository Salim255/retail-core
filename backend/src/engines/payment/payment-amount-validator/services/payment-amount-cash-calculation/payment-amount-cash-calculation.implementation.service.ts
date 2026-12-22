import { CashAmountBreakdown } from '../../types/cash-amount-breakdown.type.js';
import { PaymentAmountInvariantsService } from '../payment-amount-invariants/payment-amount-invariants.interface.service.js';
import { PaymentAmountValidationService } from '../payment-amount-validation/payment-amount-validation.interface.service.js';
import { PaymentAmountCashCalculationService } from './payment-amount-cash-calculation.interface.service.js';

export class PaymentAmountCashCalculationServiceImpl extends PaymentAmountCashCalculationService {
  constructor(
    private readonly invariants: PaymentAmountInvariantsService,
    private readonly validation: PaymentAmountValidationService,
  ) {
    super();
  }

  calculateCashChange(requiredAmount: number, tenderedAmount: number): number {
    this.validation.validateRequiredAmount(requiredAmount);
    this.validation.validateMonetaryAmount(tenderedAmount);
    this.invariants.validateAmountIsSufficient(requiredAmount, tenderedAmount);
    return tenderedAmount - requiredAmount;
  }

  calculateCashAmountBreakdown(
    requiredAmount: number,
    tenderedAmount: number,
  ): CashAmountBreakdown {
    const requiredChangeAmount = this.calculateCashChange(
      requiredAmount,
      tenderedAmount,
    );
    return Object.freeze({
      requiredAmount,
      tenderedAmount,
      expectedAppliedAmount: requiredAmount,
      requiredChangeAmount,
    });
  }
}
