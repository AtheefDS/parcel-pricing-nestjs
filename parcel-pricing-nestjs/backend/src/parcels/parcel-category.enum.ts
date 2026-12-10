// This file keeps the allowed parcel categories and their starting prices together.
export enum ParcelCategory {
  // Use DOCUMENT as the API value for letters and paperwork.
  DOCUMENT = 'DOCUMENT',
  // Use NORMAL as the API value for ordinary parcels.
  NORMAL = 'NORMAL',
  // Use FRAGILE as the API value for breakable parcels.
  FRAGILE = 'FRAGILE',
}

export const BASE_CHARGE: Record<ParcelCategory, number> = {
  // Set the starting price for documents.
  [ParcelCategory.DOCUMENT]: 150,
  // Set the starting price for ordinary parcels.
  [ParcelCategory.NORMAL]: 250,
  // Set the starting price for fragile parcels.
  [ParcelCategory.FRAGILE]: 400,
};
