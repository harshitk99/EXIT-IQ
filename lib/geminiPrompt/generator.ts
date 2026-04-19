import { GoogleGenerativeAI } from '@google/generative-ai';
import { AggregatedResult } from '@/lib/engine/aggregator';
import { ValuationResult } from '@/types';

// --- Output Type ---

export interface GeminiInsight {
  key_drivers: string[];
  risk_flags: string[];
  narrative: string;
  confidence_score: number;
}

// --- Prompt Builder ---

function buildPrompt(signals: AggregatedResult, valuation: ValuationResult): string {
  return `
You are a senior real estate collateral analyst AI.

Below are computed signals from a property valuation engine. Analyze them and return a JSON response.

## Computed Signals

### Weighted Scores
${JSON.stringify(signals.weightedScores, null, 2)}

### Drivers (positive factors)
${signals.combinedDrivers.map((d) => `- ${d}`).join('\n')}

### Flags (risk factors)
${signals.combinedFlags.map((f) => `- ${f}`).join('\n')}

### Valuation Summary
- Market Value Range: ₹${valuation.market_value_range[0].toLocaleString()} – ₹${valuation.market_value_range[1].toLocaleString()}
- Distress Value Range: ₹${valuation.distress_value_range[0].toLocaleString()} – ₹${valuation.distress_value_range[1].toLocaleString()}
- Resale Potential Index: ${valuation.resale_potential_index}/100
- Estimated Time to Sell: ${valuation.estimated_time_to_sell_days[0]}–${valuation.estimated_time_to_sell_days[1]} days

## Instructions

1. Summarize the top 3–5 key drivers (positive lending signals).
2. Summarize the top 3–5 risk flags (caution areas for lenders).
3. Write a 2–3 sentence narrative suitable for a credit committee report.
4. Assign a confidence_score (0 to 1) reflecting how reliable this valuation is.

## STRICT OUTPUT FORMAT

Respond ONLY with valid JSON. No markdown, no explanation, no code fences.

{
  "key_drivers": ["string", ...],
  "risk_flags": ["string", ...],
  "narrative": "string",
  "confidence_score": number
}
`.trim();
}

// --- Fallback Generator ---

function buildFallback(signals: AggregatedResult, valuation: ValuationResult): GeminiInsight {
  return {
    key_drivers: signals.combinedDrivers.slice(0, 5),
    risk_flags: signals.combinedFlags.slice(0, 5),
    narrative: `Property valued at ₹${valuation.market_value_range[0].toLocaleString()}–₹${valuation.market_value_range[1].toLocaleString()} with a resale potential index of ${valuation.resale_potential_index}/100. ${signals.combinedFlags.length > 0 ? 'Key risks have been identified that may affect liquidation timelines.' : 'No major risk flags detected.'}`,
    confidence_score: valuation.confidence_score,
  };
}

// --- Safe JSON Extractor ---

function extractJSON(raw: string): object | null {
  // Try direct parse first
  try { return JSON.parse(raw); } catch { /* continue */ }

  // Try extracting from markdown code fences
  const fenceMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) {
    try { return JSON.parse(fenceMatch[1].trim()); } catch { /* continue */ }
  }

  // Try extracting first { ... } block
  const braceMatch = raw.match(/\{[\s\S]*\}/);
  if (braceMatch) {
    try { return JSON.parse(braceMatch[0]); } catch { /* continue */ }
  }

  return null;
}

// --- Main Gemini Call ---

export const getGeminiInsight = async (
  signals: AggregatedResult,
  valuation: ValuationResult
): Promise<GeminiInsight> => {
  const apiKey = process.env.GEMINI_API_KEY;

  // If no API key, return deterministic fallback silently
  if (!apiKey) {
    console.warn('[GeminiPrompt] No GEMINI_API_KEY found — using deterministic fallback.');
    return buildFallback(signals, valuation);
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.0-flash',
      generationConfig: {
        temperature: 0.3, // Low creativity — we want structured factual output
        maxOutputTokens: 1024,
        responseMimeType: 'application/json',
      },
    });

    const prompt = buildPrompt(signals, valuation);
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    // Attempt strict JSON extraction with fallback layers
    const parsed = extractJSON(responseText);

    if (
      parsed &&
      Array.isArray((parsed as any).key_drivers) &&
      Array.isArray((parsed as any).risk_flags) &&
      typeof (parsed as any).narrative === 'string' &&
      typeof (parsed as any).confidence_score === 'number'
    ) {
      return parsed as GeminiInsight;
    }

    // Structure mismatch — use fallback
    console.warn('[GeminiPrompt] Response structure mismatch — using fallback.');
    return buildFallback(signals, valuation);

  } catch (error) {
    console.error('[GeminiPrompt] API call failed:', error);
    return buildFallback(signals, valuation);
  }
};
