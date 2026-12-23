/**
 * A request to change an account's descriptive information. Omitted
 * properties keep their current value; at least one must be supplied.
 */
export interface UpdateAccountInformationCommand {
  readonly accountId: string;
  readonly name?: string;
  readonly description?: string;
}
