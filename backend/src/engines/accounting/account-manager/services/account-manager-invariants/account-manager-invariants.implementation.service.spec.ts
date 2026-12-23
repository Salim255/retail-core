import { AccountStateBalanceSideServiceImpl } from '../../../account-state/services/account-state-balance-side/account-state-balance-side.implementation.service.js';
import { AccountStateCreationServiceImpl } from '../../../account-state/services/account-state-creation/account-state-creation.implementation.service.js';
import { AccountStateIdentityServiceImpl } from '../../../account-state/services/account-state-identity/account-state-identity.implementation.service.js';
import { AccountStateInvariantsServiceImpl } from '../../../account-state/services/account-state-invariants/account-state-invariants.implementation.service.js';
import { AccountStateServiceImpl } from '../../../account-state/services/account-state.implementation.service.js';
import { AccountStateErrorCode } from '../../../account-state/types/account-state-error-code.enum.js';
import { AccountState } from '../../../account-state/types/account-state.type.js';
import { AccountStatus } from '../../../account-state/types/account-status.type.js';
import { AccountManagerErrorCode } from '../../types/account-manager-error-code.enum.js';
import { AccountArchivalAssessment } from '../../types/account-archival-assessment.type.js';
import { AccountManagerInvariantsServiceImpl } from '../../services/account-manager-invariants/account-manager-invariants.implementation.service.js';

describe('AccountManagerInvariantsServiceImpl', () => {
  // Account State, real services
  const stateInvariants = new AccountStateInvariantsServiceImpl();
  const accountState = new AccountStateServiceImpl(
    stateInvariants,
    new AccountStateCreationServiceImpl(stateInvariants),
    new AccountStateIdentityServiceImpl(stateInvariants),
    new AccountStateBalanceSideServiceImpl(stateInvariants),
  );
  // Account Manager, real services
  const invariants = new AccountManagerInvariantsServiceImpl(accountState);

  const errorWith = (code: string) => expect.objectContaining({ code });
  /** Casts an invalid value past the type checker. */
  const bad = <T>(value: unknown): T => value as T;

  const cash = accountState.createAccountState({
    accountId: 'ACC-001',
    code: '1000',
    name: 'Cash',
    description: 'Physical cash held by the business',
    type: 'ASSET',
  });
  const bank = accountState.createAccountState({
    accountId: 'ACC-002',
    code: '1100',
    name: 'Bank',
    type: 'ASSET',
  });
  const sales = accountState.createAccountState({
    accountId: 'ACC-003',
    code: '4000',
    name: 'Sales Revenue',
    type: 'REVENUE',
  });
  /** ACC-001 Cash 1000, ACC-002 Bank 1100, ACC-003 Sales Revenue 4000. */
  const chart: readonly AccountState[] = Object.freeze([cash, bank, sales]);
  const withStatus = (account: AccountState, status: AccountStatus) =>
    Object.freeze({ ...account, status });
  /** Zero balance, EUR, nothing outstanding, unless changed. */
  const assessmentFor = (
    account: AccountState,
    changes: Partial<AccountArchivalAssessment> = {},
  ): AccountArchivalAssessment =>
    Object.freeze({
      accountId: account.accountId,
      currency: 'EUR',
      balance: 0,
      hasOutstandingReferences: false,
      ...changes,
    });

  describe('collection (ACI-01..03)', () => {
    it('accepts a valid chart, an empty one and archived accounts', () => {
      expect(() => invariants.validateAccountCollection(chart)).not.toThrow();
      expect(() => invariants.validateAccountCollection([])).not.toThrow();
      expect(() =>
        invariants.validateAccountCollection([withStatus(bank, 'ARCHIVED')]),
      ).not.toThrow();
    });
    it.each([null, undefined, {}, 'ACC-001'])(
      'rejects %p as a chart',
      (value) => {
        expect(() => invariants.validateAccountCollection(bad(value))).toThrow(
          errorWith(AccountManagerErrorCode.INVALID_ACCOUNT_COLLECTION),
        );
      },
    );
    it('rejects an invalid account in the chart (ACI-01)', () => {
      expect(() =>
        invariants.validateAccountCollection([cash, { ...bank, code: 'X' }]),
      ).toThrow(errorWith(AccountStateErrorCode.INVALID_ACCOUNT_CODE));
    });
    it('rejects two valid accounts sharing an id (ACI-02)', () => {
      expect(() =>
        invariants.validateAccountCollection([
          cash,
          { ...bank, accountId: 'ACC-001' },
        ]),
      ).toThrow(
        errorWith(
          AccountManagerErrorCode.ACCOUNT_COLLECTION_INTEGRITY_VIOLATION,
        ),
      );
    });
    it('rejects two valid accounts sharing code 1000 (ACI-03)', () => {
      expect(() =>
        invariants.validateAccountCollection([cash, { ...bank, code: '1000' }]),
      ).toThrow(
        errorWith(
          AccountManagerErrorCode.ACCOUNT_COLLECTION_INTEGRITY_VIOLATION,
        ),
      );
    });
    it('treats ids case-sensitively and codes as exact strings', () => {
      expect(() =>
        invariants.validateAccountCollection([
          cash,
          { ...bank, accountId: 'acc-001', code: '01000' },
        ]),
      ).not.toThrow();
    });
  });

  describe('single-account rules reuse Account State', () => {
    it('validateAccountId, validateAccountCode, validateAccountType, validateAccountStatus', () => {
      expect(() => invariants.validateAccountId('')).toThrow(
        errorWith(AccountStateErrorCode.INVALID_ACCOUNT_ID),
      );
      expect(() => invariants.validateAccountCode('-1000')).toThrow(
        errorWith(AccountStateErrorCode.INVALID_ACCOUNT_CODE),
      );
      expect(() => invariants.validateAccountType(bad('INCOME'))).toThrow(
        errorWith(AccountStateErrorCode.INVALID_ACCOUNT_TYPE),
      );
      expect(() => invariants.validateAccountStatus(bad('CLOSED'))).toThrow(
        errorWith(AccountStateErrorCode.INVALID_ACCOUNT_STATUS),
      );
      expect(() => invariants.validateAccountState(bad(null))).toThrow(
        errorWith(AccountStateErrorCode.INVALID_ACCOUNT_STATE),
      );
    });
  });

  describe('commands', () => {
    it.each([null, undefined, [], 'ACC-001'])(
      'validateAccountCommand rejects %p',
      (value) => {
        expect(() => invariants.validateAccountCommand(bad(value))).toThrow(
          errorWith(AccountManagerErrorCode.INVALID_ACCOUNT_COMMAND),
        );
      },
    );
    it('validateCommandHasOnlyFields', () => {
      expect(() =>
        invariants.validateCommandHasOnlyFields({ accountId: 'ACC-001' }, [
          'accountId',
        ]),
      ).not.toThrow();
      expect(() =>
        invariants.validateCommandHasOnlyFields(
          { accountId: 'ACC-001', balance: 0 },
          ['accountId'],
        ),
      ).toThrow(errorWith(AccountManagerErrorCode.UNEXPECTED_COMMAND_PROPERTY));
    });
    it('validateCommandMatchesAccount is exact and case-sensitive', () => {
      expect(() =>
        invariants.validateCommandMatchesAccount(
          { accountId: 'ACC-001' },
          cash,
        ),
      ).not.toThrow();
      expect(() =>
        invariants.validateCommandMatchesAccount(
          { accountId: 'acc-001' },
          cash,
        ),
      ).toThrow(errorWith(AccountManagerErrorCode.ACCOUNT_ID_MISMATCH));
    });
    it('validateAccountIdentifiers requires an object', () => {
      expect(() => invariants.validateAccountIdentifiers(bad(null))).toThrow(
        errorWith(AccountManagerErrorCode.INVALID_ACCOUNT_IDENTIFIERS),
      );
    });
  });

  describe('uniqueness (AM-02, AM-03, ACI-04, ACI-05)', () => {
    it.each(['ACTIVE', 'INACTIVE', 'ARCHIVED'] as const)(
      'a %s account reserves its id and code',
      (status) => {
        const accounts = [withStatus(bank, status)];
        expect(() =>
          invariants.validateAccountIdIsUnique('ACC-002', accounts),
        ).toThrow(errorWith(AccountManagerErrorCode.DUPLICATE_ACCOUNT_ID));
        expect(() =>
          invariants.validateAccountCodeIsUnique('1100', accounts),
        ).toThrow(errorWith(AccountManagerErrorCode.DUPLICATE_ACCOUNT_CODE));
      },
    );
    it('accepts unused identifiers', () => {
      expect(() =>
        invariants.validateAccountIdIsUnique('ACC-004', chart),
      ).not.toThrow();
      expect(() =>
        invariants.validateAccountCodeIsUnique('1200', chart),
      ).not.toThrow();
    });
  });

  describe('information', () => {
    it('validateAccountIsNotArchived', () => {
      expect(() =>
        invariants.validateAccountIsNotArchived(withStatus(cash, 'INACTIVE')),
      ).not.toThrow();
      expect(() =>
        invariants.validateAccountIsNotArchived(withStatus(cash, 'ARCHIVED')),
      ).toThrow(
        errorWith(
          AccountManagerErrorCode.ARCHIVED_ACCOUNT_MODIFICATION_NOT_ALLOWED,
        ),
      );
    });
    it('validateInformationUpdateIsNotEmpty', () => {
      expect(() =>
        invariants.validateInformationUpdateIsNotEmpty({
          accountId: 'ACC-001',
          description: '',
        }),
      ).not.toThrow();
      for (const command of [
        { accountId: 'ACC-001' },
        { accountId: 'ACC-001', name: undefined },
      ]) {
        expect(() =>
          invariants.validateInformationUpdateIsNotEmpty(command),
        ).toThrow(
          errorWith(AccountManagerErrorCode.EMPTY_ACCOUNT_INFORMATION_UPDATE),
        );
      }
    });
  });

  describe('lifecycle policy (ACI-07)', () => {
    it.each([
      ['ACTIVE', 'ACTIVE', false],
      ['ACTIVE', 'INACTIVE', true],
      ['ACTIVE', 'ARCHIVED', false],
      ['INACTIVE', 'ACTIVE', true],
      ['INACTIVE', 'INACTIVE', false],
      ['INACTIVE', 'ARCHIVED', true],
      ['ARCHIVED', 'ACTIVE', false],
      ['ARCHIVED', 'INACTIVE', false],
      ['ARCHIVED', 'ARCHIVED', false],
    ] as const)('%s -> %s: %s', (from, to, allowed) => {
      expect(invariants.isTransitionAllowed(from, to)).toBe(allowed);
      const check = () =>
        invariants.validateTransitionAllowed(withStatus(cash, from), to);
      if (allowed) {
        expect(check).not.toThrow();
      } else {
        expect(check).toThrow(
          errorWith(AccountManagerErrorCode.ACCOUNT_TRANSITION_NOT_ALLOWED),
        );
      }
    });
  });

  describe('archival assessment', () => {
    it('accepts a well-formed assessment', () => {
      expect(() =>
        invariants.validateArchivalAssessment(assessmentFor(bank)),
      ).not.toThrow();
    });
    it.each<[string, unknown]>([
      ['a missing assessment', undefined],
      ['a non-object', 'zero'],
      ['a blank account id', { ...assessmentFor(bank), accountId: ' ' }],
      ['a missing currency', { ...assessmentFor(bank), currency: undefined }],
      ['a string balance', { ...assessmentFor(bank), balance: '0' }],
      ['a NaN balance', { ...assessmentFor(bank), balance: Number.NaN }],
      ['an infinite balance', { ...assessmentFor(bank), balance: Infinity }],
      [
        'a non-boolean reference flag',
        { ...assessmentFor(bank), hasOutstandingReferences: 0 },
      ],
      ['an extra property', { ...assessmentFor(bank), trusted: true }],
    ])('rejects %s', (_label, value) => {
      expect(() => invariants.validateArchivalAssessment(bad(value))).toThrow(
        errorWith(AccountManagerErrorCode.INVALID_ARCHIVAL_ASSESSMENT),
      );
    });
    it('validateAssessmentBelongsToAccount (AM-32)', () => {
      expect(() =>
        invariants.validateAssessmentBelongsToAccount(
          assessmentFor(cash),
          bank,
        ),
      ).toThrow(
        errorWith(AccountManagerErrorCode.ARCHIVAL_ASSESSMENT_ACCOUNT_MISMATCH),
      );
    });
    it('validateAssessmentCurrencyMatches (AM-33)', () => {
      expect(() =>
        invariants.validateAssessmentCurrencyMatches(
          assessmentFor(bank, { currency: 'USD' }),
          bank,
        ),
      ).toThrow(
        errorWith(
          AccountManagerErrorCode.ARCHIVAL_ASSESSMENT_CURRENCY_MISMATCH,
        ),
      );
    });
    it.each([500, -500, 0.01])(
      'validateAccountBalanceIsZero rejects %s (AM-34)',
      (balance) => {
        expect(() =>
          invariants.validateAccountBalanceIsZero(
            assessmentFor(bank, { balance }),
          ),
        ).toThrow(errorWith(AccountManagerErrorCode.NONZERO_ACCOUNT_BALANCE));
      },
    );
    it('validateAccountBalanceIsZero accepts 0 and -0', () => {
      for (const balance of [0, -0]) {
        expect(() =>
          invariants.validateAccountBalanceIsZero(
            assessmentFor(bank, { balance }),
          ),
        ).not.toThrow();
      }
    });
    it('validateNoOutstandingReferences (AM-35)', () => {
      expect(() =>
        invariants.validateNoOutstandingReferences(
          assessmentFor(bank, { hasOutstandingReferences: true }),
        ),
      ).toThrow(
        errorWith(AccountManagerErrorCode.OUTSTANDING_ACCOUNT_REFERENCES),
      );
    });
  });

  describe('eligibility', () => {
    it.each([
      ['ACTIVE', true],
      ['INACTIVE', false],
      ['ARCHIVED', false],
    ] as const)('a %s account postable: %s', (status, postable) => {
      expect(invariants.isAccountPostable(withStatus(cash, status))).toBe(
        postable,
      );
      const check = () =>
        invariants.validateAccountIsPostable(withStatus(cash, status));
      if (postable) {
        expect(check).not.toThrow();
      } else {
        expect(check).toThrow(
          errorWith(AccountManagerErrorCode.ACCOUNT_NOT_POSTABLE),
        );
      }
    });
  });
});
