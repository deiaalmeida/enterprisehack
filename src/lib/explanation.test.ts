import { describe, expect, it } from 'vitest';
import { buildAggregateExplanationPayload, deterministicExplanation } from './explanation';

describe('explanation payloads', () => {
  it('contains aggregate metrics only', () => {
    const payload = buildAggregateExplanationPayload({
      industry: 'Warehousing',
      distinctClaimCount: 12,
      percentageOfTotal: 30,
      totalDistinctClaims: 40,
      rank: 1,
    });

    expect(payload).toEqual({
      patternTitle: 'Largest claim concentration: Warehousing',
      industry: 'Warehousing',
      distinctClaimCount: 12,
      percentageOfTotal: 30,
      totalDistinctClaims: 40,
      rank: 1,
      evidence: [
        { metric: 'Distinct claims in segment', value: '12' },
        { metric: 'Percentage of total distinct claims', value: '30.0%' },
        { metric: 'Portfolio rank by absolute claim volume', value: '#1' },
      ],
    });
    expect(JSON.stringify(payload)).not.toContain('claimIdentifier');
  });

  it('provides deterministic fallback when AI is unavailable', () => {
    const explanation = deterministicExplanation({
      patternTitle: 'Largest claim concentration: Warehousing',
      industry: 'Warehousing',
      distinctClaimCount: 12,
      percentageOfTotal: 30,
      totalDistinctClaims: 40,
      rank: 1,
      evidence: [],
    });

    expect(explanation.aiAvailable).toBe(false);
    expect(explanation.limitation).toContain('aggregate metrics only');
  });
});
