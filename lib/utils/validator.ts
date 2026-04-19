import { ValuationInputSchema, ValuationInput } from '@/types';

export interface ValidationResponse {
  isValid: boolean;
  errors: string[];
  fraudFlags: string[];
}

// --- Fraud Rules (post-schema business logic) ---

type FraudRule = { check: (d: ValuationInput) => boolean; message: string };

const FRAUD_RULES: FraudRule[] = [
  {
    check: (d) => d.property_details.sub_type === 'apartment' && d.property_details.size_sqft > 10000,
    message: 'Unrealistic Size: Apartment exceeds 10,000 sqft.',
  },
  {
    check: (d) => d.property_details.sub_type === 'villa' && (d.property_details.floor ?? 0) > 1,
    message: 'Plausibility Issue: Villa registered on an upper floor.',
  },
  {
    check: (d) => d.property_details.type === 'residential' && d.property_details.sub_type === 'warehouse',
    message: 'Zoning Conflict: Warehouse listed under residential property type.',
  },
  {
    check: (d) => (d.optional?.circle_rate ?? Infinity) < 10,
    message: 'Suspiciously Low: Reported circle rate is under threshold ($10/sqft).',
  },
  {
    check: (d) => (d.optional?.circle_rate ?? 0) > 10000,
    message: 'Suspiciously High: Reported circle rate exceeds bounds ($10,000/sqft).',
  },
  {
    check: (d) =>
      d.property_details.floor !== undefined &&
      d.property_details.total_floors !== undefined &&
      d.property_details.floor > d.property_details.total_floors,
    message: 'Physical Impossibility: Unit floor is higher than total structural floors.',
  },
];

// --- Engine ---

export const validatePropertyInput = (data: unknown): ValidationResponse => {
  // 1. Zod handles all structural + type + constraint validation in one pass
  const result = ValuationInputSchema.safeParse(data);

  if (!result.success) {
    const errors = result.error.issues.map(
      (issue) => `${issue.path.join('.')} — ${issue.message}`
    );
    return { isValid: false, errors, fraudFlags: [] };
  }

  // 2. Data is now fully typed & safe — run business-level fraud checks
  const parsed = result.data;
  const fraudFlags = FRAUD_RULES
    .filter((r) => r.check(parsed))
    .map((r) => r.message);

  return { isValid: true, errors: [], fraudFlags };
};
