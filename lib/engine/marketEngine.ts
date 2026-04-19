import { PropertyDetails, LocationDetails } from '@/types';

export interface MarketEngineOutput {
  market_score: number; // 0-1 represent general momentum baseline
  fungibility_score: number; // 0-1 representing asset swapability / buyer pool depth
  drivers: string[];
  flags: string[];
}

/**
 * Market Dynamics Engine
 * Determines how liquid the asset is based heavily on its structural fungibility
 * and macroeconomic demand-supply proxies.
 */
export const evaluateMarketDynamics = (property: PropertyDetails, location?: LocationDetails): MarketEngineOutput => {
  let score = 0.5; // Base neutral momentum
  let fungibility_score = 0.5; // Base buyer pool size
  const drivers: string[] = [];
  const flags: string[] = [];

  // 1. Demand & Fungibility Mapping via Asset Classes
  if (property.type === 'residential') {
    if (property.sub_type === 'apartment') {
      fungibility_score += 0.4; // Extremely high fungibility / high buyer pool
      score += 0.2; // High standard demand
      drivers.push('Standard residential apartment configurations possess extremely high market fungibility.');
      
      // Penalize demand purely if sizing is utterly anomalous for an apartment
      if (property.size_sqft > 8000) {
        fungibility_score -= 0.5;
        score -= 0.3;
        flags.push('Anomalous apartment size drops fungibility drastically. Requires niche luxury buyer profile.');
      }
    } else if (property.sub_type === 'villa') {
      fungibility_score -= 0.1; 
      score += 0.1; // Aspirations keep values buoyant, but fewer buyers exist
      flags.push('Villas represent niche luxury products possessing significantly longer expected sales cycles.');
    } else if (property.sub_type === 'plot') {
      fungibility_score += 0.1; // Plots are typically extremely liquid baseline assets
      score += 0.1;
    }
  } else if (property.type === 'commercial') {
    fungibility_score -= 0.2; // Baseline drop for all commercial vs residential limits
    if (property.sub_type === 'shop') {
      if (property.size_sqft < 2000) {
        score += 0.15;
        fungibility_score += 0.2;
        drivers.push('Retail shops under 2000 sqft retain high liquidity among small business investors.');
      } else {
        flags.push('Large retail floorspace necessitates corporate leasing; slows down pure sale velocity.');
      }
    }
  } else if (property.type === 'industrial') {
    fungibility_score -= 0.3; // Very restricted cohort
    if (property.sub_type === 'warehouse') {
      score += 0.2; // Currently hot institutional demand globally
      drivers.push('Warehousing assets show incredibly strong macro institutional demand despite lower retail fungibility.');
    } else {
      score -= 0.2;
      flags.push('Specialized industrial asset faces heavily restricted prospect pool.');
    }
  }

  // Final Bounds checking & Formatting
  const market_score = Number(Math.max(0.0, Math.min(1.0, score)).toFixed(2));
  const normalized_fungibility = Number(Math.max(0.0, Math.min(1.0, fungibility_score)).toFixed(2));

  return {
    market_score,
    fungibility_score: normalized_fungibility,
    drivers,
    flags
  };
};
