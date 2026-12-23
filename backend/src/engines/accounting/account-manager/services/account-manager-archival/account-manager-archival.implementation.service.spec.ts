import { AccountStateBalanceSideServiceImpl } from '../../../account-state/services/account-state-balance-side/account-state-balance-side.implementation.service.js';
import { AccountStateCreationServiceImpl } from '../../../account-state/services/account-state-creation/account-state-creation.implementation.service.js';
import { AccountStateIdentityServiceImpl } from '../../../account-state/services/account-state-identity/account-state-identity.implementation.service.js';
import { AccountStateInvariantsServiceImpl } from '../../../account-state/services/account-state-invariants/account-state-invariants.implementation.service.js';
import { AccountStateTransitionServiceImpl } from '../../../account-state/services/account-state-transition/account-state-transition.implementation.service.js';
import { AccountStateServiceImpl } from '../../../account-state/services/account-state.implementation.service.js';
import { AccountState } from '../../../account-state/types/account-state.type.js';
import { AccountStatus } from '../../../account-state/types/account-status.type.js';
import { AccountManagerErrorCode } from '../../types/account-manager-error-code.enum.js';
import { AccountArchivalAssessment } from '../../types/account-archival-assessment.type.js';
import { AccountManagerInvariantsServiceImpl } from '../../services/account-manager-invariants/account-manager-invariants.implementation.service.js';
import { AccountManagerLifecycleTransitionServiceImpl } from '../../services/account-manager-lifecycle-transition/account-manager-lifecycle-transition.implementation.service.js';
import { AccountManagerArchivalServiceImpl } from '../../services/account-manager-archival/account-manager-archival.implementation.service.js';

describe('AccountManagerArchivalServiceImpl', () => {
  // Account State, real services
  const stateInvariants = new AccountStateInvariantsServiceImpl();
  const accountState = new AccountStateServiceImpl(
    stateInvariants,
    new AccountStateCreationServiceImpl(stateInvariants),
    new AccountStateIdentityServiceImpl(stateInvariants),
    new AccountStateBalanceSideServiceImpl(stateInvariants),
  );
  const accountStateTransition = new AccountStateTransitionServiceImpl(
    stateInvariants,
  );
  // Account Manager, real services
  const invariants = new AccountManagerInvariantsServiceImpl(accountState);
  const lifecycle = new AccountManagerLifecycleTransitionServiceImpl(
    invariants,
    accountStateTransition,
  );
  const archival = new AccountManagerArchivalServiceImpl(invariants, lifecycle);

  const errorWith = (code: string) => expect.objectContaining({ code });
  /** Casts an invalid value past the type checker. */
  const bad = <T>(value: unknown): T => value as T;

  const bank = accountState.createAccountState({
    accountId: 'ACC-002',
    code: '1100',
    name: 'Bank',
    type: 'ASSET',
  });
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

  const inactiveBank = withStatus(bank, 'INACTIVE');
  const archive = (
    account: AccountState,
    assessment: AccountArchivalAssessment = assessmentFor(account),
  ) =>
    archival.archiveAccount(
      account,
      { accountId: account.accountId },
      assessment,
    );

  it('archives an inactive account with zero balance and nothing outstanding', () => {
    const archived = archive(inactiveBank);
    expect(archived).toEqual({ ...bank, status: 'ARCHIVED' });
    expect(Object.isFrozen(archived)).toBe(true);
    expect(inactiveBank.status).toBe('INACTIVE');
  });

  describe('rejections', () => {
    it('an ACTIVE account (AM-30)', () => {
      expect(() => archive(bank)).toThrow(
        errorWith(AccountManagerErrorCode.ACCOUNT_TRANSITION_NOT_ALLOWED),
      );
    });
    it('an already ARCHIVED account', () => {
      expect(() => archive(withStatus(bank, 'ARCHIVED'))).toThrow(
        errorWith(AccountManagerErrorCode.ACCOUNT_TRANSITION_NOT_ALLOWED),
      );
    });
    it('a command for another account (AM-31)', () => {
      expect(() =>
        archival.archiveAccount(
          inactiveBank,
          { accountId: 'ACC-001' },
          assessmentFor(inactiveBank),
        ),
      ).toThrow(errorWith(AccountManagerErrorCode.ACCOUNT_ID_MISMATCH));
    });
    it('no trusted assessment', () => {
      expect(() =>
        archival.archiveAccount(
          inactiveBank,
          { accountId: 'ACC-002' },
          bad(undefined),
        ),
      ).toThrow(errorWith(AccountManagerErrorCode.INVALID_ARCHIVAL_ASSESSMENT));
    });
    it.each<
      [string, Partial<AccountArchivalAssessment>, AccountManagerErrorCode]
    >([
      [
        'for another account',
        { accountId: 'ACC-001' },
        AccountManagerErrorCode.ARCHIVAL_ASSESSMENT_ACCOUNT_MISMATCH,
      ],
      [
        'in another currency',
        { currency: 'USD' },
        AccountManagerErrorCode.ARCHIVAL_ASSESSMENT_CURRENCY_MISMATCH,
      ],
      [
        'with a positive balance',
        { balance: 500 },
        AccountManagerErrorCode.NONZERO_ACCOUNT_BALANCE,
      ],
      [
        'with a negative balance',
        { balance: -500 },
        AccountManagerErrorCode.NONZERO_ACCOUNT_BALANCE,
      ],
      [
        'with outstanding obligations',
        { hasOutstandingReferences: true },
        AccountManagerErrorCode.OUTSTANDING_ACCOUNT_REFERENCES,
      ],
    ])('an assessment %s', (_label, changes, code) => {
      expect(() =>
        archive(inactiveBank, assessmentFor(inactiveBank, changes)),
      ).toThrow(errorWith(code));
    });
    it('checks the lifecycle before the financial assessment', () => {
      expect(() =>
        archive(bank, assessmentFor(bank, { balance: 500 })),
      ).toThrow(
        errorWith(AccountManagerErrorCode.ACCOUNT_TRANSITION_NOT_ALLOWED),
      );
    });
  });
});
