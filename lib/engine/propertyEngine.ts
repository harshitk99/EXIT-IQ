import { PropertyDetails } from '@/types';

export interface PropertyEngineOutput {
  property_score: number; // 0-1
  depreciation_factor: number; // Penalty scalar 
  drivers: string[];
  flags: string[];
}

/**
 * Property Engine
 * Evaluates core physical characteristics.
 */
export const evaluateProperty = (details: PropertyDetails): PropertyEngineOutput => {
  let score = 0.5; // Base starting point neutral
  let depreciation_factor = 0; // Baseline no depreciation
  const drivers: string[] = [];
  const flags: string[] = [];

  // 1. Size Logic
  // Penalize very small or very large proxy bounds, boost standard "2BHK" (~800 - 1500 bounds)
  if (details.type === 'residential') {
    if (details.size_sqft < 400) {
      score -= 0.15;
      flags.push('Micro-unit sizing restricts buyer pool to niche investors.');
    } else if (details.size_sqft >= 800 && details.size_sqft <= 1500) {
      score += 0.2;
      drivers.push('Standard 2BHK/3BHK configuration ensures extremely high market fungibility.');
    } else if (details.size_sqft > 4000 && details.sub_type === 'apartment') {
      score -= 0.1;
      flags.push('Unusually massive apartment dimension restricts general audience sales velocity.');
    }
  }

  // 2. Age / Depreciation Logic
  if (details.age_years < 5) {
    score += 0.15;
    drivers.push('Brand new or recently developed property fetches premium valuation.');
  } else if (details.age_years >= 15 && details.age_years < 30) {
    score -= 0.1;
    depreciation_factor = 0.15; // 15% physical depreciation haircut
    flags.push('Aging building starting to incur structural depreciation.');
  } else if (details.age_years >= 30) {
    score -= 0.25;
    depreciation_factor = 0.35; // 35% physical depreciation haircut
    flags.push('Extremely old structure. High physical depreciation and heavy renovation requirement.');
  }

  // 3. Floor & Lift Logic
  if (details.type === 'commercial' && details.sub_type === 'shop') {
    if (details.floor === 0) {
      score += 0.3; // Massive boost for ground floor commercial
      drivers.push('Prime commercial location: Ground floor layout offers unmatched footfall premium.');
    } else if (details.floor && details.floor > 1) {
      score -= 0.15;
      flags.push('Elevated commercial shop floor reduces incidental passing footfall significantly.');
    }
  }

  if (details.type === 'residential' && details.sub_type === 'apartment' && details.floor !== undefined) {
    // High floor penalty without lift
    if (details.floor >= 3 && !details.lift) {
      score -= 0.25;
      flags.push(`Massive friction: High floor (${details.floor}) accessed entirely without an elevator.`);
    } else if (details.floor > 0 && details.lift) {
      score += 0.05;
      drivers.push('Elevated unit serviced beneficially by a lift structure.');
    }
  }

  // Final Bounds checking
  const property_score = Number(Math.max(0.0, Math.min(1.0, score)).toFixed(2));

  return {
    property_score,
    depreciation_factor,
    drivers,
    flags
  };
};
