// This is the first module NestJS loads. It connects the parcel feature to the server.
import { Module } from '@nestjs/common';

// Load the module that contains the parcel routes and pricing service.
import { ParcelsModule } from './parcels/parcels.module';

// Register this group of code as a NestJS module.
@Module({
  // Load the parcel module when the app starts.
  imports: [ParcelsModule],
})
export class AppModule {}
