// This file lists the values the API sends back after it works out a price.
export interface PricingResponseDto {
  // Return the category so the user can see which one was priced.
  category: string;

  // Show the weight measured on a scale.
  actualWeight: number;

  // Show the weight worked out from the dimensions.
  volumetricWeight: number;

  // Show the rounded weight used to calculate the charge.
  chargeableWeight: number;

  // Show the starting fee for the category.
  baseCharge: number;

  // Show the amount charged for the billed weight.
  weightCharge: number;

  // Show the extra fee for an oversized parcel, or zero.
  oversizedSurcharge: number;

  // Show the full amount after adding the charges.
  totalPrice: number;
}
