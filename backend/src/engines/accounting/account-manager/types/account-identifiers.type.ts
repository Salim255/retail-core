/** The two permanent identifiers that must be unique in the book. */
export interface AccountIdentifiers {
  /** Permanent internal identity; opaque and case-sensitive. */
  readonly accountId: string;
  /** Permanent business code; an exact digit string ("0010" != "10"). */
  readonly code: string;
}
