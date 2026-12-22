/**
 * - ACTIVE    operational; may receive new postings, subject to validation
 * - INACTIVE  temporarily disabled; its history stays available
 * - ARCHIVED  permanently retired (terminal); its history stays preserved
 *
 * A status change never removes financial history.
 */
export type AccountStatus = 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
