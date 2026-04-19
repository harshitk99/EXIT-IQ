import { NextResponse } from 'next/server';
import { validatePropertyInput } from '@/lib/utils/validator';
import { evaluateLocation } from '@/lib/engine/locationEngine';
import { evaluateProperty } from '@/lib/engine/propertyEngine';
import { evaluateLegalRisk } from '@/lib/engine/legalEngine';
import { evaluateMarketDynamics } from '@/lib/engine/marketEngine';
import { evaluateIncomeSignal } from '@/lib/engine/incomeEngine';
import { aggregateEngineOutputs } from '@/lib/engine/aggregator';
import { runValuation } from '@/lib/engine/valuationService';
import { getGeminiInsight } from '@/lib/geminiPrompt/generator';

export async function POST(request: Request) {
  try {
    // ── 0. Parse body safely ──
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid JSON body' },
        { status: 400 }
      );
    }

    // ── 1. Validate input (Zod + fraud checks) ──
    const validation = validatePropertyInput(body);

    if (!validation.isValid) {
      return NextResponse.json(
        { success: false, error: 'Validation failed', details: validation.errors },
        { status: 400 }
      );
    }

    // Input is now fully typed after Zod parse
    const input = body as import('@/types').ValuationInput;

    // ── 2. Run all engines independently ──
    const locationResult = evaluateLocation(input.location.lat, input.location.lng);
    const propertyResult = evaluateProperty(input.property_details);
    const legalResult = evaluateLegalRisk(input.legal);
    const marketResult = evaluateMarketDynamics(input.property_details, input.location);

    // ── 3. Run valuation service (computes base value internally for income engine) ──
    const valuation = runValuation(input);

    // Income engine needs base value — use the mid-point of market range as proxy
    const baseValueProxy = (valuation.market_value_range[0] + valuation.market_value_range[1]) / 2;
    const incomeResult = evaluateIncomeSignal(input.usage, baseValueProxy);

    // ── 4. Aggregate all engine outputs ──
    const aggregated = aggregateEngineOutputs({
      location: locationResult,
      property: propertyResult,
      legal: legalResult,
      market: marketResult,
      income: incomeResult,
    });

    // ── 5. Call Gemini for AI narrative layer ──
    const geminiInsight = await getGeminiInsight(aggregated, valuation);

    // ── 6. Merge & return final response ──
    return NextResponse.json({
      success: true,
      data: {
        // Core valuation outputs
        market_value_range: valuation.market_value_range,
        distress_value_range: valuation.distress_value_range,
        resale_potential_index: valuation.resale_potential_index,
        estimated_time_to_sell_days: valuation.estimated_time_to_sell_days,
        confidence_score: valuation.confidence_score,

        // Aggregated signals
        key_drivers: geminiInsight.key_drivers,
        risk_flags: geminiInsight.risk_flags,

        // AI narrative
        narrative: geminiInsight.narrative,

        // Fraud flags from validation layer
        fraud_flags: validation.fraudFlags,

        // Detailed engine breakdown (for transparency / debugging)
        engine_scores: aggregated.weightedScores,
      },
    });
  } catch (error: unknown) {
    console.error('[API /valuation] Unhandled error:', error);

    const message =
      error instanceof Error ? error.message : 'An unexpected error occurred';

    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    service: 'EXIT IQ — Collateral Valuation Engine',
    version: '1.0.0',
    endpoint: 'POST /api/valuation',
    status: 'operational',
  });
}
