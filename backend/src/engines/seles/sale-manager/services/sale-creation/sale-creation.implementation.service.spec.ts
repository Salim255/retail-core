import { SaleStateCreationServiceImpl } from '../../../sale-state/services/sale-state-creation/sale-state-creation.implementation.service.js';
import { SaleStateIdentityServiceImpl } from '../../../sale-state/services/sale-state-identity/sale-state-identity.implementation.service.js';
import { SaleStateInvariantsServiceImpl } from '../../../sale-state/services/sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateTotalsServiceImpl } from '../../../sale-state/services/sale-state-totals/sale-state-totals.implementation.service.js';
import { SaleStateServiceImpl } from '../../../sale-state/services/sale-state.implementation.service.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleChangeErrorCode } from '../../types/sale-change-error-code.enum.js';
import { SaleInitiation } from '../../types/sale-initiation.type.js';
import { SaleChangeInvariantsServiceImpl } from '../sale-change-invariants/sale-change-invariants.implementation.service.js';
import { SaleCreationServiceImpl } from './sale-creation.implementation.service.js';

describe('SaleCreationServiceImpl', () => {
  const stateInvariants = new SaleStateInvariantsServiceImpl();
  const saleState = new SaleStateServiceImpl(
    stateInvariants,
    new SaleStateCreationServiceImpl(stateInvariants),
    new SaleStateIdentityServiceImpl(stateInvariants),
    new SaleStateTotalsServiceImpl(stateInvariants),
  );
  const creation = new SaleCreationServiceImpl(
    new SaleChangeInvariantsServiceImpl(saleState),
    saleState,
  );
  const initiation: SaleInitiation = {
    cashierId: 'CSH-001',
    locationId: 'ST-001',
    currency: 'EUR',
  };
  const errorWith = (code: SaleChangeErrorCode) =>
    expect.objectContaining({ code });

  it('cashier CSH-001 at store ST-001 initiates SAL-001: open, empty, anonymous, frozen', () => {
    const sale = creation.createSale(initiation, []);
    expect(sale).toEqual({
      saleId: 'SAL-001',
      locationId: 'ST-001',
      cashierId: 'CSH-001',
      currency: 'EUR',
      customerId: null,
      status: 'OPEN',
      items: [],
    });
    expect(Object.isFrozen(sale)).toBe(true);
    expect(Object.isFrozen(sale.items)).toBe(true);
  });

  it('gives each new sale the next permanent identity', () => {
    const first = creation.createSale(initiation, []);
    const second = creation.createSale(initiation, [first]);
    const third = creation.createSale({ ...initiation, cashierId: 'CSH-002' }, [
      first,
      second,
    ]);
    expect([first.saleId, second.saleId, third.saleId]).toEqual([
      'SAL-001',
      'SAL-002',
      'SAL-003',
    ]);
  });

  it('ignores a supplied sale id, status, customer or items', () => {
    const sale = creation.createSale(
      {
        ...initiation,
        saleId: 'SAL-999',
        status: 'COMPLETED',
        customerId: 'CUS-001',
        items: [{}],
      } as SaleInitiation,
      [],
    );
    expect(sale).toMatchObject({
      saleId: 'SAL-001',
      status: 'OPEN',
      customerId: null,
      items: [],
    });
  });

  it.each<[Partial<SaleInitiation>, SaleChangeErrorCode]>([
    [{ cashierId: ' ' }, SaleChangeErrorCode.INVALID_CASHIER_ID],
    [{ locationId: '' }, SaleChangeErrorCode.INVALID_LOCATION_ID],
    [{ currency: 'eur' }, SaleChangeErrorCode.INVALID_CURRENCY],
  ])('rejects %o', (change, code) => {
    expect(() => creation.createSale({ ...initiation, ...change }, [])).toThrow(
      errorWith(code),
    );
  });

  describe('check order', () => {
    it('checks the initiation before the existing sales', () => {
      expect(() =>
        creation.createSale(null as unknown as SaleInitiation, null as never),
      ).toThrow(errorWith(SaleChangeErrorCode.INVALID_SALE_INITIATION));
    });

    it('rejects an invalid sales list', () => {
      expect(() =>
        creation.createSale(initiation, 'SAL-001' as unknown as SaleState[]),
      ).toThrow(errorWith(SaleChangeErrorCode.INVALID_EXISTING_SALES));
    });
  });
});
