/**
 * Trusted financial facts needed to archive an account, which Account
 * State cannot know because it stores no balance.
 *
 * It must eventually be derived from the Ledger Manager and outstanding
 * business obligations, never be an arbitrary balance from a caller.
 * Until then it comes from controlled fixtures, and production archival
 * stays blocked.
 */
export interface AccountArchivalAssessment {
  readonly accountId: string;
  readonly currency: string;
  /** The account's ledger balance; must be exactly zero to archive. */
  readonly balance: number;
  /**
   * Whether outstanding obligations or pending operations still need the
   * account. Historical journal entries are not outstanding references.
   */
  readonly hasOutstandingReferences: boolean;
}
