import { SaleState } from '../../sale-state/types/sale-state.type.js';
import { SaleStatus } from '../../sale-state/types/sale-status.type.js';
import {
  buildProposedSaleWithStatus,
  isLifecycleTransitionPermitted,
  isTerminalSaleStatus,
} from './sale-lifecycle-manager.utils.js';

describe('sale lifecycle manager utils', () => {
  it.each<[SaleStatus, boolean]>([
    ['OPEN', false],
    ['PENDING_PAYMENT', false],
    ['COMPLETED', true],
    ['CANCELLED', true],
  ])('isTerminalSaleStatus(%s) is %p', (status, expected) => {
    expect(isTerminalSaleStatus(status)).toBe(expected);
  });

  it('isLifecycleTransitionPermitted never permits staying put', () => {
    for (const status of [
      'OPEN',
      'PENDING_PAYMENT',
      'COMPLETED',
      'CANCELLED',
    ] as SaleStatus[]) {
      expect(isLifecycleTransitionPermitted(status, status)).toBe(false);
    }
    expect(isLifecycleTransitionPermitted('PENDING_PAYMENT', 'OPEN')).toBe(
      true,
    );
  });

  it('buildProposedSaleWithStatus drops the identity and changes only the status', () => {
    const sale: SaleState = {
      saleId: 'SAL-001',
      locationId: 'ST-001',
      cashierId: 'CSH-001',
      currency: 'EUR',
      customerId: null,
      status: 'OPEN',
      items: [],
    };
    expect(buildProposedSaleWithStatus(sale, 'CANCELLED')).toEqual({
      currency: 'EUR',
      customerId: null,
      status: 'CANCELLED',
      items: [],
    });
    expect(sale.status).toBe('OPEN');
  });
});
