// This file tells NestJS which web addresses handle parcel requests.
import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
// Use the request type so the inputs have the expected parcel fields.
import { PricingRequestDto } from './dto/pricing-request.dto';
// Use the response type so callers know which values they will receive.
import { PricingResponseDto } from './dto/pricing-response.dto';
// Use the service that holds the pricing rules.
import { PricingService } from './pricing.service';

// Start every route in this controller with /api/parcels.
@Controller('api/parcels')
export class ParcelsController {
  // Ask NestJS for the pricing service so this controller can use it.
  constructor(private readonly pricingService: PricingService) {}

  // This request calculates a price, so a successful response is HTTP 200.
  @Post('calculate')
  // Return HTTP 200 after a successful calculation.
  @HttpCode(200)
  calculatePrice(@Body() request: PricingRequestDto): PricingResponseDto {
    // Ask the service to calculate the price using the validated request.
    return this.pricingService.calculatePrice(request);
  }

  // Send GET requests ending in /test to the method below.
  @Get('test')
  test(): string {
    // Give someone checking the server a simple success message.
    return 'Parcel Pricing System API is working!';
  }
}
