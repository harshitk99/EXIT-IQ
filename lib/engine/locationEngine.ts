export interface LocationEngineOutput {
  infrastructure_score: number; // 0-100
  market_activity_score: number; // 0-100
  neighbourhood_score: number; // 0-100
  normalized_score: number; // 0-1
  drivers: string[];
  flags: string[];
}

/**
 * A deterministic pseudo-random generator bounded between 0 and 1.
 * Acts as a proxy oracle based uniquely on lat/lng coordinates.
 */
function simulateFeatureProximity(lat: number, lng: number, featureSeedOffset: number): number {
  const seed = (Math.abs(lat) * 13) + (Math.abs(lng) * 97) + featureSeedOffset;
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

export const evaluateLocation = (lat: number, lng: number): LocationEngineOutput => {
  const drivers: string[] = [];
  const flags: string[] = [];

  // 1. Simulate proximity scoring using deterministic rules (Math.sin offsets)
  // Seed offsets guarantee that lat/lng resolves to the same exact "reality" each time it is checked
  
  // Metro proximity score (0-1 multiplier)
  const metroProximity = simulateFeatureProximity(lat, lng, 1);
  // Highway proximity score (0-1 multiplier)
  const highwayProximity = simulateFeatureProximity(lat, lng, 2);
  // Commercial zone clustering (0-1 multiplier)
  const commercialZone = simulateFeatureProximity(lat, lng, 3);

  // 2. Synthesize Component Scores (0-100 scales)
  // Infrastructure borrows heavily from Metro and Highways
  let infrastructure_score = Math.round(((metroProximity * 0.6) + (highwayProximity * 0.4)) * 100);
  
  // Market Activity borrows from Commercial zone and generic locational "buzz"
  let market_activity_score = Math.round(((commercialZone * 0.7) + (metroProximity * 0.3)) * 100);
  
  // Neighborhood score aggregates everything neutrally
  let neighbourhood_score = Math.round((infrastructure_score * 0.4 + market_activity_score * 0.6));

  // 3. Driver and Flag Check Bounds
  if (metroProximity > 0.8) {
    infrastructure_score = Math.min(100, infrastructure_score + 10);
    drivers.push('High value proximity: Metro / Mass transit located nearby.');
  }

  if (highwayProximity > 0.7) {
    drivers.push('Excellent road connectivity to major highways.');
  } else if (highwayProximity < 0.2) {
    flags.push('Poor road infrastructure and connectivity limits base value.');
  }

  if (commercialZone > 0.75) {
    market_activity_score = Math.min(100, market_activity_score + 15);
    drivers.push('Located near robust commercial zones, ensuring strong liquidity.');
  } else if (commercialZone < 0.3) {
    flags.push('Low commercial activity in the immediate vicinity.');
  }

  if (infrastructure_score < 40) {
    flags.push('Overall neighborhood infrastructure proxy is critically low.');
  }

  // 4. Compute Normalized 0-1 Score
  const rawUnifiedAverage = (infrastructure_score + market_activity_score + neighbourhood_score) / 3;
  const normalized_score = Number((rawUnifiedAverage / 100).toFixed(2));

  return {
    infrastructure_score,
    market_activity_score,
    neighbourhood_score,
    normalized_score,
    drivers,
    flags
  };
};
