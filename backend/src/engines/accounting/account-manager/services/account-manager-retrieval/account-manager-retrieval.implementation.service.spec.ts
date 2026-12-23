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
import { AccountManagerRetrievalServiceImpl } from '../../services/account-manager-retrieval/account-manager-retrieval.implementation.service.js';

describe('AccountManagerRetrievalServiceImpl', () => {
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
  const retrieval = new AccountManagerRetrievalServiceImpl(invariants);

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

  const make = (
    accountId: string,
    code: string,
    name: string,
    type: AccountState['type'],
  ) => accountState.createAccountState({ accountId, code, name, type });
  /** The ten-account example chart. */
  const fullChart: readonly AccountState[] = Object.freeze([
    cash,
    bank,
    make('ACC-004', '1200', 'Card Clearing', 'ASSET'),
    make('ACC-005', '1300', 'Inventory', 'ASSET'),
    make('ACC-006', '2000', 'Supplier Payable', 'LIABILITY'),
    make('ACC-007', '2100', 'Customer Advances', 'LIABILITY'),
    make('ACC-008', '3000', 'Owner Capital', 'EQUITY'),
    sales,
    make('ACC-009', '5000', 'Cost of Goods Sold', 'EXPENSE'),
    withStatus(make('ACC-010', '5100', 'Rent Expense', 'EXPENSE'), 'ARCHIVED'),
  ]);

  describe('findAccountById', () => {
    it('returns the matching account, archived included', () => {
      expect(retrieval.findAccountById('ACC-003', fullChart)).toBe(sales);
      expect(retrieval.findAccountById('ACC-010', fullChart)?.status).toBe(
        'ARCHIVED',
      );
    });
    it('returns undefined for a valid but unknown id; ids are case-sensitive', () => {
      expect(retrieval.findAccountById('ACC-999', fullChart)).toBeUndefined();
      expect(retrieval.findAccountById('acc-001', fullChart)).toBeUndefined();
    });
    it('rejects an invalid id format', () => {
      expect(() => retrieval.findAccountById('', fullChart)).toThrow(
        errorWith(AccountStateErrorCode.INVALID_ACCOUNT_ID),
      );
    });
    it('raises an integrity error for duplicate matches', () => {
      expect(() =>
        retrieval.findAccountById('ACC-001', [
          cash,
          { ...bank, accountId: 'ACC-001' },
        ]),
      ).toThrow(
        errorWith(
          AccountManagerErrorCode.ACCOUNT_COLLECTION_INTEGRITY_VIOLATION,
        ),
      );
    });
  });

  describe('findAccountByCode', () => {
    it('returns the matching account; codes are exact', () => {
      expect(retrieval.findAccountByCode('1100', fullChart)).toBe(bank);
      expect(retrieval.findAccountByCode('01100', fullChart)).toBeUndefined();
    });
    it('rejects an invalid code format', () => {
      expect(() => retrieval.findAccountByCode('ABC', fullChart)).toThrow(
        errorWith(AccountStateErrorCode.INVALID_ACCOUNT_CODE),
      );
    });
    it('raises an integrity error for duplicate matches', () => {
      expect(() =>
        retrieval.findAccountByCode('1000', [cash, { ...bank, code: '1000' }]),
      ).toThrow(
        errorWith(
          AccountManagerErrorCode.ACCOUNT_COLLECTION_INTEGRITY_VIOLATION,
        ),
      );
    });
  });

  describe('getAccountsByType', () => {
    it.each([
      ['ASSET', ['ACC-001', 'ACC-002', 'ACC-004', 'ACC-005']],
      ['LIABILITY', ['ACC-006', 'ACC-007']],
      ['EQUITY', ['ACC-008']],
      ['REVENUE', ['ACC-003']],
      ['EXPENSE', ['ACC-009', 'ACC-010']],
    ] as const)('%s accounts', (type, ids) => {
      const accounts = retrieval.getAccountsByType(type, fullChart);
      expect(accounts.map((account) => account.accountId)).toEqual(ids);
      expect(Object.isFrozen(accounts)).toBe(true);
    });
    it('returns an empty list when nothing matches', () => {
      expect(retrieval.getAccountsByType('EQUITY', chart)).toEqual([]);
    });
    it('rejects an unknown classification', () => {
      expect(() =>
        retrieval.getAccountsByType(bad('INCOME'), fullChart),
      ).toThrow(errorWith(AccountStateErrorCode.INVALID_ACCOUNT_TYPE));
    });
  });

  describe('getAccountsByStatus', () => {
    it('lists accounts by status', () => {
      expect(
        retrieval
          .getAccountsByStatus('ARCHIVED', fullChart)
          .map((a) => a.accountId),
      ).toEqual(['ACC-010']);
      expect(retrieval.getAccountsByStatus('ACTIVE', fullChart)).toHaveLength(
        9,
      );
      expect(retrieval.getAccountsByStatus('INACTIVE', fullChart)).toEqual([]);
    });
    it('rejects an unknown status', () => {
      expect(() =>
        retrieval.getAccountsByStatus(bad('CLOSED'), fullChart),
      ).toThrow(errorWith(AccountStateErrorCode.INVALID_ACCOUNT_STATUS));
    });
  });

  it('rejects a chart that is not a list', () => {
    expect(() => retrieval.findAccountById('ACC-001', bad({}))).toThrow(
      errorWith(AccountManagerErrorCode.INVALID_ACCOUNT_COLLECTION),
    );
  });
});
