/** A request to reactivate an account (INACTIVE -> ACTIVE: restore operational use.) */
export interface ReactivateAccountCommand {
  readonly accountId: string;
}
