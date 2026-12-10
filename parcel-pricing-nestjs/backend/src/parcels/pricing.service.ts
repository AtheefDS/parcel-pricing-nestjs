import { Injectable } from '@nestjs/common';
import { PricingRequestDto } from './dto/pricing-request.dto';
import { PricingResponseDto } from './dto/pricing-response.dto';
import { BASE_CHARGE } from './parcel-category.enum';

const PRICE_PER_KG = 100;
const OVERSIZED_SURCHARGE = 250;
const VOLUMETRIC_DIVISOR = 5000;
const MAX_DIMENSION_CM = 50;

@Injectable()
export class PricingService {
  calculatePrice(request: PricingRequestDto): PricingResponseDto {
    const { category, weight: actualWeight, length, width, height } = request;

    // A large, light parcel can cost more because it takes up more space.
    const parcelVolume = length * width * height;
    const volumetricWeight = parcelVolume / VOLUMETRIC_DIVISOR;
    const heavierWeight = Math.max(actualWeight, volumetricWeight);
    const chargeableWeight = Math.ceil(heavierWeight);

    const baseCharge = BASE_CHARGE[category];
    const weightCharge = chargeableWeight * PRICE_PER_KG;

    // One oversized side is enough to add a single surcharge.
    const isOversized =
      length > MAX_DIMENSION_CM || width > MAX_DIMENSION_CM || height > MAX_DIMENSION_CM;
    const oversizedSurcharge = isOversized ? OVERSIZED_SURCHARGE : 0;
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
