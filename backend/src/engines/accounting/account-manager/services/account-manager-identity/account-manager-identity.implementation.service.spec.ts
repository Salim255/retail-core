import { AccountStateBalanceSideServiceImpl } from '../../../account-state/services/account-state-balance-side/account-state-balance-side.implementation.service.js';
import { AccountStateCreationServiceImpl } from '../../../account-state/services/account-state-creation/account-state-creation.implementation.service.js';
import { AccountStateIdentityServiceImpl } from '../../../account-state/services/account-state-identity/account-state-identity.implementation.service.js';
import { AccountStateInvariantsServiceImpl } from '../../../account-state/services/account-state-invariants/account-state-invariants.implementation.service.js';
import { AccountStateServiceImpl } from '../../../account-state/services/account-state.implementation.service.js';
import { AccountStateErrorCode } from '../../../account-state/types/account-state-error-code.enum.js';
import { AccountState } from '../../../account-state/types/account-state.type.js';
import { AccountStatus } from '../../../account-state/types/account-status.type.js';
import { AccountManagerErrorCode } from '../../types/account-manager-error-code.enum.js';
import { AccountManagerInvariantsServiceImpl } from '../../services/account-manager-invariants/account-manager-invariants.implementation.service.js';
import { AccountManagerIdentityServiceImpl } from '../../services/account-manager-identity/account-manager-identity.implementation.service.js';

describe('AccountManagerIdentityServiceImpl', () => {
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
  const identity = new AccountManagerIdentityServiceImpl(invariants);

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

  describe('validateAccountIdentifiers', () => {
    it.each<[string, string, string, AccountManagerErrorCode | null]>([
      [
        'Card Clearing reusing ACC-001',
        'ACC-001',
        '1200',
        AccountManagerErrorCode.DUPLICATE_ACCOUNT_ID,
      ],
      [
        'Store Cash reusing code 1000',
        'ACC-004',
        '1000',
        AccountManagerErrorCode.DUPLICATE_ACCOUNT_CODE,
      ],
      ['Card Clearing with unique identifiers', 'ACC-004', '1200', null],
    ])('%s', (_label, accountId, code, error) => {
      const check = () =>
        identity.validateAccountIdentifiers({ accountId, code }, chart);
      if (error === null) {
        expect(check).not.toThrow();
      } else {
        expect(check).toThrow(errorWith(error));
      }
    });
    it('checks the formats before the chart', () => {
      expect(() =>
        identity.validateAccountIdentifiers(
          { accountId: 'ACC-004', code: '12 00' },
          bad(null),
        ),
      ).toThrow(errorWith(AccountStateErrorCode.INVALID_ACCOUNT_CODE));
    });
    it('rejects missing identifiers', () => {
      expect(() =>
        identity.validateAccountIdentifiers(bad(undefined), chart),
      ).toThrow(errorWith(AccountManagerErrorCode.INVALID_ACCOUNT_IDENTIFIERS));
    });
  });

  describe('assertAccountIdIsUnique', () => {
    it('accepts a new id; ids are case-sensitive', () => {
      expect(() =>
        identity.assertAccountIdIsUnique('ACC-004', chart),
      ).not.toThrow();
      expect(() =>
        identity.assertAccountIdIsUnique('acc-001', chart),
      ).not.toThrow();
    });
    it('rejects an existing id, even archived', () => {
      expect(() =>
        identity.assertAccountIdIsUnique('ACC-002', [
          withStatus(bank, 'ARCHIVED'),
        ]),
      ).toThrow(errorWith(AccountManagerErrorCode.DUPLICATE_ACCOUNT_ID));
    });
    it('rejects an invalid id format', () => {
      expect(() => identity.assertAccountIdIsUnique('  ', chart)).toThrow(
        errorWith(AccountStateErrorCode.INVALID_ACCOUNT_ID),
      );
    });
  });

  describe('assertAccountCodeIsUnique', () => {
    it('accepts a new code; codes are exact strings', () => {
      expect(() =>
        identity.assertAccountCodeIsUnique('1200', chart),
      ).not.toThrow();
      expect(() =>
        identity.assertAccountCodeIsUnique('01000', chart),
      ).not.toThrow();
    });
    it('rejects an existing code, even inactive', () => {
      expect(() =>
        identity.assertAccountCodeIsUnique('1000', [
          withStatus(cash, 'INACTIVE'),
        ]),
      ).toThrow(errorWith(AccountManagerErrorCode.DUPLICATE_ACCOUNT_CODE));
    });
    it('rejects an invalid code format', () => {
      expect(() => identity.assertAccountCodeIsUnique('-1000', chart)).toThrow(
        errorWith(AccountStateErrorCode.INVALID_ACCOUNT_CODE),
      );
    });
  });
});
