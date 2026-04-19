import { LegalDetails, UsageDetails } from '@/types';

export interface ConfidenceInput {
  usage: UsageDetails;
  legal: Partial<LegalDetails>;
  optional?: {
    images?: string[];
    circle_rate?: number;
  };
  locationScore: number;
}

/**
 * Computes a holistic confidence score describing the reliability of the overall valuation.
 * High confidence: Data is well-documented (images, explicit rent/circle rate inputs).
 * Low confidence: Heavily reliant on synthetic proxies or missing critical fields.
 */
export function evaluateConfidence({ usage, legal, optional, locationScore }: ConfidenceInput): number {
  let score = 0.8; // Base confidence

  // --- Reductions ---
  // Missing rental income (prevents accurate yield calculation proxy)
  if (!usage.monthly_rent) {
    score -= 0.05;
  }

  // Missing crucial legal signals
  if (!legal.ownership || legal.clear_title === undefined) {
    score -= 0.10;
  }

  // No multimedia evidence
  if (!optional?.images || optional.images.length === 0) {
    score -= 0.05;
  }

  // --- Boosts ---
  // Strong location signals increase predictability
  if (locationScore >= 0.75) {
    score += 0.05;
  }

  // Clamp safely between 0.0 and 1.0
  return Number(Math.max(0, Math.min(1.0, score)).toFixed(2));
}
