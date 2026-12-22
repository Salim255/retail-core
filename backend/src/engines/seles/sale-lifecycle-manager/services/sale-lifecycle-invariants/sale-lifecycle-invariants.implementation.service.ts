import { SaleStateService } from '../../../sale-state/services/sale-state.interface.service.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleStatus } from '../../../sale-state/types/sale-status.type.js';
import {
  isNonBlankString,
  isSaleStatus,
} from '../../../sale-state/utils/sale-state.utils.js';
import { InvalidSaleLifecycleError } from '../../errors/sale-lifecycle-manager.errors.js';
import { SaleLifecycleCommand } from '../../types/sale-lifecycle-command.type.js';
import { SaleLifecycleErrorCode } from '../../types/sale-lifecycle-error-code.enum.js';
import {
  isLifecycleTransitionPermitted,
  isTerminalSaleStatus,
} from '../../utils/sale-lifecycle-manager.utils.js';
import { SaleLifecycleInvariantsService } from './sale-lifecycle-invariants.interface.service.js';

export class SaleLifecycleInvariantsServiceImpl extends SaleLifecycleInvariantsService {
  constructor(private readonly saleState: SaleStateService) {
    super();
  }

  validateSaleState(state: SaleState): void {
    this.saleState.validateSaleState(state);
  }

  validateLifecycleCommand(command: SaleLifecycleCommand): void {
    if (typeof command !== 'object' || command === null) {
      throw new InvalidSaleLifecycleError(
        SaleLifecycleErrorCode.INVALID_LIFECYCLE_COMMAND,
      );
    }
  }

  validateCommandSaleId(command: SaleLifecycleCommand): void {
    if (!isNonBlankString(command.saleId)) {
      throw new InvalidSaleLifecycleError(
        SaleLifecycleErrorCode.INVALID_COMMAND_SALE_ID,
      );
    }
  }

  validateCommandTargetsSale(
    state: SaleState,
    command: SaleLifecycleCommand,
  ): void {
    if (command.saleId !== state.saleId) {
      throw new InvalidSaleLifecycleError(
        SaleLifecycleErrorCode.SALE_ID_MISMATCH,
      );
    }
  }

  validateTargetStatus(targetStatus: SaleStatus): void {
    if (!isSaleStatus(targetStatus)) {
      throw new InvalidSaleLifecycleError(
        SaleLifecycleErrorCode.INVALID_TARGET_STATUS,
      );
    }
  }

  validateSaleIsNotTerminal(state: SaleState): void {
    if (isTerminalSaleStatus(state.status)) {
      throw new InvalidSaleLifecycleError(
        SaleLifecycleErrorCode.SALE_IN_TERMINAL_STATUS,
      );
    }
  }

  validateSaleIsNotAlreadyIn(state: SaleState, targetStatus: SaleStatus): void {
    if (state.status === targetStatus) {
      throw new InvalidSaleLifecycleError(
        SaleLifecycleErrorCode.SALE_ALREADY_IN_STATUS,
      );
    }
  }

  validateTransitionIsPermitted(
    state: SaleState,
    targetStatus: SaleStatus,
  ): void {
    if (!this.isTransitionPermitted(state, targetStatus)) {
      throw new InvalidSaleLifecycleError(
        SaleLifecycleErrorCode.LIFECYCLE_TRANSITION_NOT_ALLOWED,
      );
    }
  }

  isTransitionPermitted(state: SaleState, targetStatus: SaleStatus): boolean {
    return isLifecycleTransitionPermitted(state.status, targetStatus);
  }

  validateSaleHasItems(state: SaleState): void {
    if (state.items.length === 0) {
      throw new InvalidSaleLifecycleError(
        SaleLifecycleErrorCode.SALE_ITEMS_REQUIRED,
      );
    }
  }
}
