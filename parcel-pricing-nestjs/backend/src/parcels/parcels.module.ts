// This file connects the parcel web routes to the service that calculates prices.
import { Module } from '@nestjs/common';

import { ParcelsController } from './parcels.controller';

// Use the service that holds the pricing rules.
import { PricingService } from './pricing.service';

// Register this group of code as a NestJS module.
@Module({
  // Register the controller so NestJS can find its routes.
  controllers: [ParcelsController],
  // Register the service so NestJS can pass it to the controller.
  providers: [PricingService],
})
export class ParcelsModule {}
