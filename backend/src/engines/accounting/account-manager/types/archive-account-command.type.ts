/** A request to archive an account (INACTIVE -> ARCHIVED: retire permanently.) */
export interface ArchiveAccountCommand {
  readonly accountId: string;
}
