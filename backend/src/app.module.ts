import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { InventoryAvailabilityModule } from './engines/inventory/inventory-availability/inventory-availability.module.js';
import { InventoryMovementJournalModule } from './engines/inventory/inventory-movement-journal/inventory-movement-journal.module.js';
import { InventoryReservationModule } from './engines/inventory/inventory-reservation/inventory-reservation.module.js';
import { InventoryStockManagerModule } from './engines/inventory/inventory-stock-manager/inventory-stock-manager.module.js';
import { CategoryManagerModule } from './engines/product-catalog/category-manager/category-manager.module.js';
import { PricingManagerModule } from './engines/product-catalog/pricing-manager/pricing-manager.module.js';
import { SaleStateModule } from './engines/seles/sale-state/sale-state.module.js';
import { SaleManagerModule } from './engines/seles/sale-manager/sale-manager.module.js';
import { SaleItemManagerModule } from './engines/seles/sale-item-manager/sale-item-manager.module.js';
import { SalePricingCalculatorModule } from './engines/seles/sale-pricing-calculator/sale-pricing-calculator.module.js';
import { SaleLifecycleManagerModule } from './engines/seles/sale-lifecycle-manager/sale-lifecycle-manager.module.js';
import { CheckoutManagerModule } from './engines/seles/checkout-manager/checkout-manager.module.js';
import { PaymentAmountValidatorModule } from './engines/payment/payment-amount-validator/payment-amount-validator.module.js';
import { PaymentStateModule } from './engines/payment/payment-state/payment-state.module.js';
import { PaymentManagerModule } from './engines/payment/payment-manager/payment-manager.module.js';
import { PaymentMethodHandlerModule } from './engines/payment/payment-method-handler/payment-method-handler.module.js';
import { PaymentLifecycleManagerModule } from './engines/payment/payment-lifecycle-manager/payment-lifecycle-manager.module.js';
import { PaymentProcessorModule } from './engines/payment/payment-processor/payment-processor.module.js';
import { AccountStateModule } from './engines/accounting/account-state/account-state.module.js';
import { AccountManagerModule } from './engines/accounting/account-manager/account-manager.module.js';
import { ProductIdentifierManagerModule } from './engines/product-catalog/product-identifier-manager/product-identifier-manager.module.js';
import { ProductLifecycleManagerModule } from './engines/product-catalog/product-lifecycle-manager/product-lifecycle-manager.module.js';
import { ProductManagerModule } from './engines/product-catalog/product-manager/product-manager.module.js';
import { ProductStateModule } from './engines/product-catalog/product-state/product-state.module.js';
import { InventoryTransferModule } from './engines/inventory/inventory-transfer/inventory-transfer.module.js';
import { InventoryStockStateModule } from './engines/inventory/inventory-stock-state/inventory-stock-state.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com,
    // then run `npx @nestjs/observe link` to write your key pair into .env.
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'backend',
    }),
    InventoryStockStateModule,
    InventoryStockManagerModule,
    InventoryAvailabilityModule,
    InventoryReservationModule,
    InventoryMovementJournalModule,
    InventoryTransferModule,
    ProductStateModule,
    ProductManagerModule,
    CategoryManagerModule,
    PricingManagerModule,
    ProductLifecycleManagerModule,
    ProductIdentifierManagerModule,
    SaleStateModule,
    SaleManagerModule,
    SaleItemManagerModule,
    SalePricingCalculatorModule,
    SaleLifecycleManagerModule,
    CheckoutManagerModule,
    PaymentAmountValidatorModule,
    PaymentStateModule,
    PaymentManagerModule,
    PaymentMethodHandlerModule,
    PaymentLifecycleManagerModule,
    PaymentProcessorModule,
    AccountStateModule,
    AccountManagerModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
