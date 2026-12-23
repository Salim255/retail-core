/** A request to deactivate an account (ACTIVE -> INACTIVE: stop new postings, keep history.) */
export interface DeactivateAccountCommand {
  readonly accountId: string;
}
