import { z } from 'zod';

// -------------------------------------------------------------
// 1. ZOD SCHEMAS — Single source of truth for validation + types
// -------------------------------------------------------------

export const LocationSchema = z.object({
  address: z.string().min(1, 'Address is required'),
  lat: z.number({ required_error: 'Latitude is required' }).min(-90).max(90),
  lng: z.number({ required_error: 'Longitude is required' }).min(-180).max(180),
});

export const PropertyDetailsSchema = z.object({
  type: z.enum(['residential', 'commercial', 'industrial']),
  sub_type: z.enum(['apartment', 'villa', 'plot', 'shop', 'warehouse']),
  size_sqft: z.number().positive('Size must be a positive number'),
  age_years: z.number().nonnegative('Age must be zero or positive'),
  floor: z.number().optional(),
  total_floors: z.number().optional(),
  lift: z.boolean().optional(),
});

export const LegalDetailsSchema = z.object({
  ownership: z.enum(['freehold', 'leasehold']),
  clear_title: z.boolean(),
});

export const UsageDetailsSchema = z.object({
  occupancy: z.enum(['self', 'rented', 'vacant']),
  monthly_rent: z.number().optional(),
});

export const ValuationInputSchema = z.object({
  location: LocationSchema,
  property_details: PropertyDetailsSchema,
  legal: LegalDetailsSchema,
  usage: UsageDetailsSchema,
  optional: z.object({
    images: z.array(z.string()).optional(),
    circle_rate: z.number().optional(),
  }).optional(),
});

// -------------------------------------------------------------
// 2. INFERRED TYPES — Auto-derived from schemas
// -------------------------------------------------------------

export type LocationDetails = z.infer<typeof LocationSchema>;
export type PropertyDetails = z.infer<typeof PropertyDetailsSchema>;
export type LegalDetails = z.infer<typeof LegalDetailsSchema>;
export type UsageDetails = z.infer<typeof UsageDetailsSchema>;
export type ValuationInput = z.infer<typeof ValuationInputSchema>;

// -------------------------------------------------------------
// 3. ENGINE OUTPUT TYPES (still manual — not from user input)
// -------------------------------------------------------------

export interface BaseEngineScore {
  score: number;
  drivers: string[];
  flags: string[];
}

export interface LocationScore extends BaseEngineScore {
  breakdown?: {
    infraScore: number;
    marketActivity: number;
    neighborhoodQuality: number;
  };
}

export interface PropertyScore extends BaseEngineScore {}
export interface LegalScore extends BaseEngineScore {}
export interface MarketScore extends BaseEngineScore {}
export interface IncomeScore extends BaseEngineScore {
  occupancy: UsageDetails['occupancy'];
}

// -------------------------------------------------------------
// 4. FINAL OUTPUT TYPE
// -------------------------------------------------------------

export interface ValuationResult {
  market_value_range: [number, number];
  distress_value_range: [number, number];
  resale_potential_index: number;
  estimated_time_to_sell_days: [number, number];
  confidence_score: number;
  key_drivers: string[];
  risk_flags: string[];
}
