import { AggregateExplanationPayload, Explanation, IndustryPattern } from '../types';
import { formatPercentage } from './analysis';

export function buildAggregateExplanationPayload(pattern: IndustryPattern): AggregateExplanationPayload {
  return {
    patternTitle: `Largest claim concentration: ${pattern.industry}`,
    industry: pattern.industry,
    distinctClaimCount: pattern.distinctClaimCount,
    percentageOfTotal: pattern.percentageOfTotal,
    totalDistinctClaims: pattern.totalDistinctClaims,
    rank: pattern.rank,
    evidence: [
      { metric: 'Distinct claims in segment', value: String(pattern.distinctClaimCount) },
      { metric: 'Percentage of total distinct claims', value: formatPercentage(pattern.percentageOfTotal) },
      { metric: 'Portfolio rank by absolute claim volume', value: `#${pattern.rank}` },
    ],
  };
}

export async function requestExplanation(pattern: IndustryPattern): Promise<Explanation> {
  const payload = buildAggregateExplanationPayload(pattern);
  const endpoint = import.meta.env.VITE_ROCKETRIDE_ENDPOINT as string | undefined;

  if (!endpoint) {
    return deterministicExplanation(payload);
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`RocketRide returned ${response.status}`);
    }

    const data = (await response.json()) as Partial<Explanation>;
    return {
      aiAvailable: true,
      executiveSummary: data.executiveSummary ?? deterministicExplanation(payload).executiveSummary,
      hypotheses: data.hypotheses ?? deterministicExplanation(payload).hypotheses,
      suggestedInvestigation:
        data.suggestedInvestigation ?? deterministicExplanation(payload).suggestedInvestigation,
      limitation: data.limitation ?? deterministicExplanation(payload).limitation,
      payload,
    };
  } catch {
    return deterministicExplanation(payload);
  }
}

export function deterministicExplanation(payload: AggregateExplanationPayload): Explanation {
  return {
    aiAvailable: false,
    executiveSummary: `${payload.industry} is the largest claim concentration in the uploaded portfolio, with ${payload.distinctClaimCount} distinct claims representing ${formatPercentage(payload.percentageOfTotal)} of total distinct claims.`,
    hypotheses: [
      'The concentration may reflect operational exposure, reporting patterns, staffing mix, or other portfolio composition factors that require investigation.',
      'Related injury characteristics and business context should be reviewed before deciding on follow-up work.',
    ],
    suggestedInvestigation: `Review aggregate claim activity for ${payload.industry}, compare it with operational context, and document whether safety analysis, reporting review, or stakeholder outreach is warranted.`,
    limitation:
      'This explanation uses aggregate metrics only. It does not infer fraud, causation, liability, eligibility, medical necessity, treatment, benefit entitlement, or individual claim outcomes.',
    payload,
  };
}
