import { UsageDetails } from '@/types';

export interface IncomeEngineOutput {
  income_score: number; // 0-1 scale bound
  rental_yield: number; // Percentage yield %
  drivers: string[];
  flags: string[];
}

/**
 * Income Signal Engine
 * Estimates capitalization rates based on assumed static cost vs organic utility generation.
 */
export const evaluateIncomeSignal = (usage: UsageDetails, estimated_value: number): IncomeEngineOutput => {
  let score = 0.3; // Baseline score assuming no active cashflow 
  let yieldPct = 0; 
  const drivers: string[] = [];
  const flags: string[] = [];

  // Protect against zero division 
  if (estimated_value > 0 && usage.occupancy === 'rented' && usage.monthly_rent) {
    const annualRent = usage.monthly_rent * 12;
    yieldPct = Number(((annualRent / estimated_value) * 100).toFixed(2));

    if (yieldPct >= 4) {
      score = 0.9;
      drivers.push(`Strong positive signal: Very high rental yield (${yieldPct}%) safely covers risk and boosts aggregate investor liquidity.`);
    } else if (yieldPct >= 2) {
      score = 0.6;
      drivers.push(`Moderate rental yield (${yieldPct}%) provides a steady income buffer.`);
    } else {
      score = 0.4; // Still better than totally vacant, but borderline
      flags.push(`Below average rental yield (${yieldPct}%) suggests potential capital over-valuation compared to organic market rents.`);
    }
  } else if (usage.occupancy === 'vacant') {
    score = 0.1;
    flags.push('Vacant property provides zero organic income and imposes immediate maintenance drain on capital margins.');
  } else if (usage.occupancy === 'self') {
    score = 0.5; // Self-occupied generally implies it's structurally cared for, acting neutrally on liquidity bounds
    drivers.push('Self-occupied property establishes stable physical conditions even if failing to generate fiat yield.');
  }

  // Ensure bounds
  const income_score = Number(Math.max(0.0, Math.min(1.0, score)).toFixed(2));

  return {
    income_score,
    rental_yield: yieldPct,
    drivers,
    flags
  };
};
