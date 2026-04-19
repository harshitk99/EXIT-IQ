import { LocationEngineOutput } from '@/lib/engine/locationEngine';
import { PropertyEngineOutput } from '@/lib/engine/propertyEngine';
import { LegalEngineOutput } from '@/lib/engine/legalEngine';
import { MarketEngineOutput } from '@/lib/engine/marketEngine';
import { IncomeEngineOutput } from '@/lib/engine/incomeEngine';

// --- Types ---

export interface EngineInputs {
  location: LocationEngineOutput;
  property: PropertyEngineOutput;
  legal: LegalEngineOutput;
  market: MarketEngineOutput;
  income: IncomeEngineOutput;
}

export interface WeightedScores {
  location: number;
  property: number;
  legal: number;
  market: number;
  income: number;
  composite: number; // Final weighted blend
}

export interface AggregatedResult {
  combinedDrivers: string[];
  combinedFlags: string[];
  weightedScores: WeightedScores;
}

// --- Weight Configuration ---

const ENGINE_WEIGHTS: Record<keyof Omit<EngineInputs, never>, number> = {
  location: 0.30,
  market: 0.25,
  legal: 0.20,
  property: 0.15,
  income: 0.10,
};

// --- Importance Keyword Ranking ---
// Drivers/flags containing these keywords float to the top of sorted output.

const IMPORTANCE_KEYWORDS = [
  'severe', 'critical', 'massive', 'heavy', 'extreme',
  'high', 'strong', 'prime', 'excellent',
  'low', 'poor', 'restricted', 'niche', 'vacant',
];

function importanceRank(text: string): number {
  const lower = text.toLowerCase();
  const idx = IMPORTANCE_KEYWORDS.findIndex((kw) => lower.includes(kw));
  return idx === -1 ? IMPORTANCE_KEYWORDS.length : idx; // Unknown → lowest priority
}

// --- Core Aggregator ---

export const aggregateEngineOutputs = (engines: EngineInputs): AggregatedResult => {
  // 1. Extract normalized scores from each engine
  const scores: Record<keyof EngineInputs, number> = {
    location: engines.location.normalized_score,
    property: engines.property.property_score,
    legal: engines.legal.legal_score,
    market: engines.market.market_score,
    income: engines.income.income_score,
  };

  // 2. Compute weighted composite
  const composite = Number(
    Object.entries(ENGINE_WEIGHTS)
      .reduce((sum, [key, weight]) => sum + scores[key as keyof EngineInputs] * weight, 0)
      .toFixed(3)
  );

  const weightedScores: WeightedScores = {
    location: Number((scores.location * ENGINE_WEIGHTS.location).toFixed(3)),
    property: Number((scores.property * ENGINE_WEIGHTS.property).toFixed(3)),
    legal: Number((scores.legal * ENGINE_WEIGHTS.legal).toFixed(3)),
    market: Number((scores.market * ENGINE_WEIGHTS.market).toFixed(3)),
    income: Number((scores.income * ENGINE_WEIGHTS.income).toFixed(3)),
    composite,
  };

  // 3. Merge drivers — deduplicate, then sort by importance
  const allDrivers = [
    ...engines.location.drivers,
    ...engines.property.drivers,
    ...engines.legal.drivers,
    ...engines.market.drivers,
    ...engines.income.drivers,
  ];

  const combinedDrivers = Array.from(new Set(allDrivers))
    .sort((a, b) => importanceRank(a) - importanceRank(b));

  // 4. Merge flags — deduplicate, then sort by importance
  const allFlags = [
    ...engines.location.flags,
    ...engines.property.flags,
    ...engines.legal.flags,
    ...engines.market.flags,
    ...engines.income.flags,
  ];

  const combinedFlags = Array.from(new Set(allFlags))
    .sort((a, b) => importanceRank(a) - importanceRank(b));

  return { combinedDrivers, combinedFlags, weightedScores };
};
