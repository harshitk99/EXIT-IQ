import { ValuationInput, ValuationResult } from '@/types';
import { evaluateLocation } from '@/lib/engine/locationEngine';
import { evaluateProperty } from '@/lib/engine/propertyEngine';
import { evaluateLegalRisk } from '@/lib/engine/legalEngine';
import { evaluateMarketDynamics } from '@/lib/engine/marketEngine';
import { evaluateIncomeSignal } from '@/lib/engine/incomeEngine';
import { getCircleRate } from '@/lib/data/circleRates';
import { evaluateConfidence } from '@/lib/engine/confidenceEngine';



// --- Resale Index Weights ---
const WEIGHTS = {
  location: 0.30,
  market: 0.30,
  legal: 0.20,
  property: 0.10,
  income: 0.10,
} as const;

// --- Main Orchestrator ---

export const runValuation = (input: ValuationInput): ValuationResult => {
  const { location, property_details, legal, usage, optional } = input;

  // ──────────────────────────────────────────────
  // 1. Run all engines
  // ──────────────────────────────────────────────
  const locResult = evaluateLocation(location.lat, location.lng);
  const propResult = evaluateProperty(property_details);
  const legalResult = evaluateLegalRisk(legal);
  const marketResult = evaluateMarketDynamics(property_details, location);

  // ──────────────────────────────────────────────
  // 2. Base Value = circle_rate × size
  // ──────────────────────────────────────────────
  const circleRateData = getCircleRate(location.lat, location.lng);
  const circleRate = optional?.circle_rate ?? circleRateData.rate;
  const baseValue = circleRate * property_details.size_sqft;

  // Income engine needs base value to compute yield
  const incomeResult = evaluateIncomeSignal(usage, baseValue);

  // ──────────────────────────────────────────────
  // 3. Apply adjustments to derive Market Value
  // ──────────────────────────────────────────────

  // Location modifier: normalized_score shifts value ±20%
  const locationAdjust = (locResult.normalized_score - 0.5) * 0.40;

  // Property modifier: score shifts value ±15%
  const propertyAdjust = (propResult.property_score - 0.5) * 0.30;

  // Depreciation haircut from property engine
  const depreciationHaircut = 1 - propResult.depreciation_factor;

  // Legal discount from legal engine
  const legalHaircut = 1 - legalResult.risk_discount;

  const adjustedValue = baseValue
    * (1 + locationAdjust)
    * (1 + propertyAdjust)
    * depreciationHaircut
    * legalHaircut;

  // Market Value Range (±8% padding)
  const market_value_range: [number, number] = [
    Math.round(adjustedValue * 0.92),
    Math.round(adjustedValue * 1.08),
  ];

  // ──────────────────────────────────────────────
  // 4. Resale Potential Index (0–100)
  // ──────────────────────────────────────────────
  const resaleRaw =
    (locResult.normalized_score * WEIGHTS.location) +
    (marketResult.market_score * WEIGHTS.market) +
    (legalResult.legal_score * WEIGHTS.legal) +
    (propResult.property_score * WEIGHTS.property) +
    (incomeResult.income_score * WEIGHTS.income);

  const resale_potential_index = Math.round(
    Math.max(0, Math.min(100, resaleRaw * 100))
  );

  // ──────────────────────────────────────────────
  // 5. Distress Value = Market × Discount
  // ──────────────────────────────────────────────
  // Discount scales inversely with resale index
  // Index 100 → 15% haircut | Index 0 → 60% haircut
  const distressDiscount = 0.60 - (resale_potential_index / 100) * 0.45;
  const distressMid = adjustedValue * (1 - distressDiscount);

  const distress_value_range: [number, number] = [
    Math.round(distressMid * 0.90),
    Math.round(distressMid * 1.05),
  ];

  // ──────────────────────────────────────────────
  // 6. Estimated Time to Sell (days range)
  // ──────────────────────────────────────────────
  let ttsMin: number, ttsMax: number;

  if (resale_potential_index >= 70) {
    ttsMin = 30; ttsMax = 90;
  } else if (resale_potential_index >= 40) {
    ttsMin = 90; ttsMax = 180;
  } else {
    ttsMin = 180; ttsMax = 365;
  }

  // Legal friction adds delay
  if (legal.ownership === 'leasehold') { ttsMin += 30; ttsMax += 45; }
  if (!legal.clear_title) { ttsMin += 120; ttsMax += 180; }

  const estimated_time_to_sell_days: [number, number] = [ttsMin, ttsMax];

  // ──────────────────────────────────────────────
  // 7. Confidence Score
  // ──────────────────────────────────────────────
  const confidence_score = evaluateConfidence({
    usage,
    legal,
    optional,
    locationScore: locResult.normalized_score,
  });

  // ──────────────────────────────────────────────
  // 8. Aggregate drivers & flags from all engines
  // ──────────────────────────────────────────────
  const key_drivers = Array.from(new Set([
    ...locResult.drivers,
    ...propResult.drivers,
    ...legalResult.drivers,
    ...marketResult.drivers,
    ...incomeResult.drivers,
  ]));

  const risk_flags = Array.from(new Set([
    ...locResult.flags,
    ...propResult.flags,
    ...legalResult.flags,
    ...marketResult.flags,
    ...incomeResult.flags,
  ]));

  return {
    market_value_range,
    distress_value_range,
    resale_potential_index,
    estimated_time_to_sell_days,
    confidence_score,
    key_drivers,
    risk_flags,
  };
};
