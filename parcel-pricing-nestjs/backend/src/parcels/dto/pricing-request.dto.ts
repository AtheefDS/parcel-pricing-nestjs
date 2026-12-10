// This file describes what a parcel request must contain and how NestJS checks it.
import {
  IsDefined,
  IsEnum,
  IsNumber,
  IsPositive
} from 'class-validator';

// Use the same category values everywhere in the backend.
import { ParcelCategory } from '../parcel-category.enum';

const finiteNumberOptions = {
  // Reject invalid calculation results as inputs.
  allowNaN: false,
  // Reject values that represent infinity.
  allowInfinity: false
};

export class PricingRequestDto {
  // Make this field required so pricing has the information it needs.
  @IsDefined({
    message: 'Parcel category is required'
  })
  // Accept only a category listed in ParcelCategory.
  @IsEnum(ParcelCategory)
  // Store the category used to pick the starting price.
  category: ParcelCategory;

  // Make this field required so pricing has the information it needs.
  @IsDefined({
    message: 'Weight is required'
  })
  // Require a real, finite number so the pricing maths can use it.
  @IsNumber(finiteNumberOptions)
  // Require a value above zero for a parcel measurement.
  @IsPositive({
    message: 'Weight must be greater than zero'
  })
  // Store the parcel's scale weight in kilograms.
  weight: number;

  // Make this field required so pricing has the information it needs.
  @IsDefined({
    message: 'Length is required'
  })
  // Require a real, finite number so the pricing maths can use it.
  @IsNumber(finiteNumberOptions)
  // Require a value above zero for a parcel measurement.
  @IsPositive({
    message: 'Length must be greater than zero'
  })
  // Store the parcel's length in centimeters.
  length: number;

  // Make this field required so pricing has the information it needs.
  @IsDefined({
    message: 'Width is required'
  })
  // Require a real, finite number so the pricing maths can use it.
  @IsNumber(finiteNumberOptions)
  // Require a value above zero for a parcel measurement.
  @IsPositive({
    message: 'Width must be greater than zero'
  })
  // Store the parcel's width in centimeters.
  width: number;

  // Make this field required so pricing has the information it needs.
  @IsDefined({
    message: 'Height is required'
  })
  // Require a real, finite number so the pricing maths can use it.
  @IsNumber(finiteNumberOptions)
  // Require a value above zero for a parcel measurement.
  @IsPositive({
    message: 'Height must be greater than zero'
  })
  // Store the parcel's height in centimeters.
  height: number;
}
