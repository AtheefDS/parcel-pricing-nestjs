// This file works out how much a parcel costs to send.
import { Injectable } from '@nestjs/common';
// Use the request type so the inputs have the expected parcel fields.
import { PricingRequestDto } from './dto/pricing-request.dto';
// Use the response type so callers know which values they will receive.
import { PricingResponseDto } from './dto/pricing-response.dto';
// Read the starting price for each category from one shared list.
import { BASE_CHARGE } from './parcel-category.enum';

// Set the amount charged for every kilogram counted for billing.
const PRICE_PER_KG = 100;
// Set the extra amount charged for an oversized parcel.
const OVERSIZED_SURCHARGE = 250;
// Use this divisor to convert the parcel volume into a weight in kilograms.
const VOLUMETRIC_DIVISOR = 5000;
// Allow sides up to this length before adding an oversized charge.
const MAX_DIMENSION_CM = 50;

// Let NestJS create and share this service with classes that need it.
@Injectable()
export class PricingService {
  // Accept the parcel details and return the full price breakdown.
  calculatePrice(request: PricingRequestDto): PricingResponseDto {
    // Take out the fields we need and call the scale weight actualWeight.
    const { category, weight: actualWeight, length, width, height } = request;

    // A large, light parcel can cost more because it takes up more space.
    const parcelVolume = length * width * height;
    // Convert the parcel's size into a weight for billing.
    const volumetricWeight = parcelVolume / VOLUMETRIC_DIVISOR;
    // Compare the scale weight with the weight based on size.
    const heavierWeight = Math.max(actualWeight, volumetricWeight);
    // Round up so any part of a kilogram is billed as a full kilogram.
    const chargeableWeight = Math.ceil(heavierWeight);

    // Look up the fee for the selected parcel category.
    const baseCharge = BASE_CHARGE[category];
    // Multiply the billed kilograms by the price per kilogram.
    const weightCharge = chargeableWeight * PRICE_PER_KG;

    // One oversized side is enough to add a single surcharge.
    const isOversized =
      length > MAX_DIMENSION_CM || width > MAX_DIMENSION_CM || height > MAX_DIMENSION_CM;
    // Add the extra fee once when the parcel is oversized.
    const oversizedSurcharge = isOversized ? OVERSIZED_SURCHARGE : 0;
    // Add the three charges to find the final amount.
    const totalPrice = baseCharge + weightCharge + oversizedSurcharge;

    return {
      category,
      actualWeight,
      volumetricWeight,
      chargeableWeight,
      baseCharge,
      weightCharge,
      oversizedSurcharge,
      totalPrice,
    };
  }
}
