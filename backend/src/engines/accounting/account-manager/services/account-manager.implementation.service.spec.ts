import { AccountStateBalanceSideServiceImpl } from '../../account-state/services/account-state-balance-side/account-state-balance-side.implementation.service.js';
import { AccountStateCreationServiceImpl } from '../../account-state/services/account-state-creation/account-state-creation.implementation.service.js';
import { AccountStateIdentityServiceImpl } from '../../account-state/services/account-state-identity/account-state-identity.implementation.service.js';
import { AccountStateInvariantsServiceImpl } from '../../account-state/services/account-state-invariants/account-state-invariants.implementation.service.js';
import { AccountStateTransitionServiceImpl } from '../../account-state/services/account-state-transition/account-state-transition.implementation.service.js';
import { AccountStateServiceImpl } from '../../account-state/services/account-state.implementation.service.js';
import { AccountState } from '../../account-state/types/account-state.type.js';
import { AccountManagerErrorCode } from '../types/account-manager-error-code.enum.js';
import { AccountArchivalAssessment } from '../types/account-archival-assessment.type.js';
import { AccountManagerInvariantsServiceImpl } from '../services/account-manager-invariants/account-manager-invariants.implementation.service.js';
import { AccountManagerCreationServiceImpl } from '../services/account-manager-creation/account-manager-creation.implementation.service.js';
import { AccountManagerIdentityServiceImpl } from '../services/account-manager-identity/account-manager-identity.implementation.service.js';
import { AccountManagerInformationServiceImpl } from '../services/account-manager-information/account-manager-information.implementation.service.js';
import { AccountManagerLifecyclePolicyServiceImpl } from '../services/account-manager-lifecycle-policy/account-manager-lifecycle-policy.implementation.service.js';
import { AccountManagerLifecycleTransitionServiceImpl } from '../services/account-manager-lifecycle-transition/account-manager-lifecycle-transition.implementation.service.js';
import { AccountManagerDeactivationServiceImpl } from '../services/account-manager-deactivation/account-manager-deactivation.implementation.service.js';
import { AccountManagerReactivationServiceImpl } from '../services/account-manager-reactivation/account-manager-reactivation.implementation.service.js';
import { AccountManagerArchivalServiceImpl } from '../services/account-manager-archival/account-manager-archival.implementation.service.js';
import { AccountManagerRetrievalServiceImpl } from '../services/account-manager-retrieval/account-manager-retrieval.implementation.service.js';
import { AccountManagerEligibilityServiceImpl } from '../services/account-manager-eligibility/account-manager-eligibility.implementation.service.js';
import { AccountManagerServiceImpl } from '../services/account-manager.implementation.service.js';

describe('AccountManagerServiceImpl', () => {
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
  const creation = new AccountManagerCreationServiceImpl(
    invariants,
    accountState,
  );
  const identity = new AccountManagerIdentityServiceImpl(invariants);
  const information = new AccountManagerInformationServiceImpl(
    invariants,
    accountStateTransition,
  );
  const lifecyclePolicy = new AccountManagerLifecyclePolicyServiceImpl(
    invariants,
  );
  const lifecycle = new AccountManagerLifecycleTransitionServiceImpl(
    invariants,
    accountStateTransition,
  );
  const deactivation = new AccountManagerDeactivationServiceImpl(lifecycle);
  const reactivation = new AccountManagerReactivationServiceImpl(lifecycle);
  const archival = new AccountManagerArchivalServiceImpl(invariants, lifecycle);
  const retrieval = new AccountManagerRetrievalServiceImpl(invariants);
  const eligibility = new AccountManagerEligibilityServiceImpl(invariants);
  const accountManager = new AccountManagerServiceImpl(
    creation,
    identity,
    information,
    lifecyclePolicy,
    deactivation,
    reactivation,
    archival,
    retrieval,
    eligibility,
  );

  const errorWith = (code: string) => expect.objectContaining({ code });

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

  it('delegates every operation', () => {
    const card = accountManager.createAccount(
      {
        accountId: 'ACC-004',
        code: '1200',
        name: 'Card Clearing',
        type: 'ASSET',
      },
      chart,
    );
    expect(card.status).toBe('ACTIVE');
    expect(() =>
      accountManager.assertAccountIdIsUnique('ACC-005', chart),
    ).not.toThrow();
    expect(() =>
      accountManager.assertAccountCodeIsUnique('1300', chart),
    ).not.toThrow();
    expect(() =>
      accountManager.validateAccountIdentifiers(
        { accountId: 'ACC-005', code: '1300' },
        chart,
      ),
    ).not.toThrow();
    expect(
      accountManager.updateAccountInformation(cash, {
        accountId: 'ACC-001',
        name: 'Till',
      }).name,
    ).toBe('Till');
    expect(accountManager.canTransitionTo(cash, 'INACTIVE')).toBe(true);
    const inactive = accountManager.deactivateAccount(bank, {
      accountId: 'ACC-002',
    });
    expect(
      accountManager.reactivateAccount(inactive, { accountId: 'ACC-002' })
        .status,
    ).toBe('ACTIVE');
    expect(
      accountManager.archiveAccount(
        inactive,
        { accountId: 'ACC-002' },
        assessmentFor(inactive),
      ).status,
    ).toBe('ARCHIVED');
    expect(accountManager.findAccountById('ACC-001', chart)).toBe(cash);
    expect(accountManager.findAccountByCode('4000', chart)).toBe(sales);
    expect(accountManager.getAccountsByType('ASSET', chart)).toEqual([
      cash,
      bank,
    ]);
    expect(accountManager.getAccountsByStatus('ACTIVE', chart)).toEqual(chart);
    expect(accountManager.isAccountPostable(cash)).toBe(true);
    expect(() => accountManager.assertAccountIsPostable(cash)).not.toThrow();
  });

  describe('laboratory experiments', () => {
    /** Simulated ledger balances: fixtures, not Account State properties. */
    const balances: Readonly<Record<string, number>> = Object.freeze({
      'ACC-001': 1000,
      'ACC-002': 0,
    });
    const assess = (account: AccountState, hasOutstandingReferences = false) =>
      assessmentFor(account, {
        balance: balances[account.accountId],
        hasOutstandingReferences,
      });

    it('creates Card Clearing with unique identifiers', () => {
      expect(() =>
        accountManager.createAccount(
          {
            accountId: 'ACC-004',
            code: '1200',
            name: 'Card Clearing',
            type: 'ASSET',
          },
          chart,
        ),
      ).not.toThrow();
    });
    it('rejects another account using code 1000 or ACC-001', () => {
      expect(() =>
        accountManager.createAccount(
          {
            accountId: 'ACC-004',
            code: '1000',
            name: 'Store Cash',
            type: 'ASSET',
          },
          chart,
        ),
      ).toThrow(errorWith(AccountManagerErrorCode.DUPLICATE_ACCOUNT_CODE));
      expect(() =>
        accountManager.createAccount(
          {
            accountId: 'ACC-001',
            code: '1200',
            name: 'Card Clearing',
            type: 'ASSET',
          },
          chart,
        ),
      ).toThrow(errorWith(AccountManagerErrorCode.DUPLICATE_ACCOUNT_ID));
    });
    it('renames Cash', () => {
      expect(
        accountManager.updateAccountInformation(cash, {
          accountId: 'ACC-001',
          name: 'Main Store Cash',
        }).name,
      ).toBe('Main Store Cash');
    });
    it('rejects archiving an active account', () => {
      expect(() =>
        accountManager.archiveAccount(
          bank,
          { accountId: 'ACC-002' },
          assess(bank),
        ),
      ).toThrow(
        errorWith(AccountManagerErrorCode.ACCOUNT_TRANSITION_NOT_ALLOWED),
      );
    });
    it('deactivates and archives Bank, then never reactivates it or reuses its code', () => {
      const inactive = accountManager.deactivateAccount(bank, {
        accountId: 'ACC-002',
      });
      const archived = accountManager.archiveAccount(
        inactive,
        { accountId: 'ACC-002' },
        assess(inactive),
      );
      expect(archived.status).toBe('ARCHIVED');
      expect(() =>
        accountManager.reactivateAccount(archived, { accountId: 'ACC-002' }),
      ).toThrow(
        errorWith(AccountManagerErrorCode.ACCOUNT_TRANSITION_NOT_ALLOWED),
      );
      expect(() =>
        accountManager.createAccount(
          {
            accountId: 'ACC-004',
            code: '1100',
            name: 'Inventory',
            type: 'ASSET',
          },
          [cash, archived, sales],
        ),
      ).toThrow(errorWith(AccountManagerErrorCode.DUPLICATE_ACCOUNT_CODE));
      expect(
        accountManager.findAccountById('ACC-002', [cash, archived, sales]),
      ).toBe(archived);
    });
    it('rejects archiving Cash because of its nonzero balance', () => {
      const inactive = accountManager.deactivateAccount(cash, {
        accountId: 'ACC-001',
      });
      expect(() =>
        accountManager.archiveAccount(
          inactive,
          { accountId: 'ACC-001' },
          assess(inactive),
        ),
      ).toThrow(errorWith(AccountManagerErrorCode.NONZERO_ACCOUNT_BALANCE));
    });
    it('blocks postings on inactive Cash until it is reactivated', () => {
      const inactive = accountManager.deactivateAccount(cash, {
        accountId: 'ACC-001',
      });
      expect(() => accountManager.assertAccountIsPostable(inactive)).toThrow(
        errorWith(AccountManagerErrorCode.ACCOUNT_NOT_POSTABLE),
      );
      const reactivated = accountManager.reactivateAccount(inactive, {
        accountId: 'ACC-001',
      });
      expect(() =>
        accountManager.assertAccountIsPostable(reactivated),
      ).not.toThrow();
    });
    it('rejects archiving Bank with outstanding obligations', () => {
      const inactive = accountManager.deactivateAccount(bank, {
        accountId: 'ACC-002',
      });
      expect(() =>
        accountManager.archiveAccount(
          inactive,
          { accountId: 'ACC-002' },
          assess(inactive, true),
        ),
      ).toThrow(
        errorWith(AccountManagerErrorCode.OUTSTANDING_ACCOUNT_REFERENCES),
      );
    });
  });
});
