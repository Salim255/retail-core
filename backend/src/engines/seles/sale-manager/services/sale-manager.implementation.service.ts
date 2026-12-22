import { SaleState } from '../../sale-state/types/sale-state.type.js';
import { SaleCustomerChangeResult } from '../types/sale-customer-change-result.type.js';
import { SaleCreationRequest } from '../types/sale-creation-request.type.js';
import { SaleCreationService } from './sale-creation/sale-creation.interface.service.js';
import { SaleCustomerAssignmentService } from './sale-customer-assignment/sale-customer-assignment.interface.service.js';
import { SaleCustomerRemovalService } from './sale-customer-removal/sale-customer-removal.interface.service.js';
import { SaleManagerService } from './sale-manager.interface.service.js';

/** Public entry point: delegates each operation to its sub-service. */
export class SaleManagerServiceImpl extends SaleManagerService {
  constructor(
    private readonly creation: SaleCreationService,
    private readonly customerAssignment: SaleCustomerAssignmentService,
    private readonly customerRemoval: SaleCustomerRemovalService,
  ) {
    super();
  }

  createSale(
    request: SaleCreationRequest,
    existingSales: readonly SaleState[],
  ): SaleState {
    return this.creation.createSale(request, existingSales);
  }

  assignCustomer(
    state: SaleState,
    customerId: string,
  ): SaleCustomerChangeResult {
    return this.customerAssignment.assignCustomer(state, customerId);
  }

  removeCustomer(state: SaleState): SaleCustomerChangeResult {
    return this.customerRemoval.removeCustomer(state);
  }
}
