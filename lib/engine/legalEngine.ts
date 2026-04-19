import { LegalDetails } from '@/types';

export interface LegalEngineOutput {
  legal_score: number; // 0-1
  risk_discount: number; // Downside haircut scaler
  drivers: string[];
  flags: string[];
}

/**
 * Legal Risk Engine
 * Exposes core legal liabilities mapped heavily to ultimate liquidation boundaries.
 */
export const evaluateLegalRisk = (legal: LegalDetails): LegalEngineOutput => {
  let score = 1.0; // Baseline assumption is clean ownership
  let risk_discount = 0.0; // Margin penalty 
  const drivers: string[] = [];
  const flags: string[] = [];

  // 1. Title Clarity logic
  if (!legal.clear_title) {
    score -= 0.6;
    risk_discount += 0.40; // 40% liquidation discount purely from unclear title
    flags.push('Unclear title poses severe legal litigation risks and massively crashes liquidity velocity.');
  } else {
    drivers.push('Clear unified title confirms solid legal standing for rapid transferation.');
  }

  // 2. Leasehold vs Freehold bounds
  if (legal.ownership === 'leasehold') {
    score -= 0.3;
    risk_discount += 0.15; // 15% inherent liquidation haircut
    flags.push('Leasehold ownership reduces absolute long-term asset value and repels certain buyer subsets compared to Freehold.');
  } else if (legal.ownership === 'freehold') {
    drivers.push('Freehold ownership guarantees pure structural rights without expiration caps.');
  }

  // Final Bounds checking & Formatting
  const legal_score = Number(Math.max(0.0, Math.min(1.0, score)).toFixed(2));
  
  // Aggregate compounding risks conservatively (ensure we don't return crazy > 1 discount)
  const normalized_risk_discount = Number(Math.max(0.0, Math.min(0.9, risk_discount)).toFixed(2));

  return {
    legal_score,
    risk_discount: normalized_risk_discount,
    drivers,
    flags
  };
};
