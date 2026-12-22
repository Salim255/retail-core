/** A confirmed card charge against the obligation it must satisfy (cents). */
export interface CardAmountValidationInput {
  readonly requiredAmount: number;
  readonly requiredCurrency: string;
  readonly chargedAmount: number;
  readonly chargedCurrency: string;
}
