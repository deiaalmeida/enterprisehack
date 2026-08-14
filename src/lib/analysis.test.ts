import { describe, expect, it } from 'vitest';
import { calculateIndustryPatterns, calculateInjuryConcentrations } from './analysis';
import { ClaimRecord } from '../types';

const records: ClaimRecord[] = [
  {
    claimIdentifier: 'A-1',
    accidentDate: '2024-01-01',
    industryCodeDescription: 'Warehousing',
    natureOfInjury: 'Sprain',
    causeOfInjury: 'Slip',
    partOfBody: 'Back',
  },
  {
    claimIdentifier: 'A-1',
    accidentDate: '2024-01-02',
    industryCodeDescription: 'Warehousing',
    natureOfInjury: 'Sprain',
    causeOfInjury: 'Slip',
    partOfBody: 'Back',
  },
  {
    claimIdentifier: 'A-2',
    accidentDate: '2024-01-03',
    industryCodeDescription: 'Restaurants',
    natureOfInjury: 'Burn',
    causeOfInjury: 'Heat',
    partOfBody: 'Hand',
  },
];

describe('calculateIndustryPatterns', () => {
  it('counts distinct claim identifiers by industry', () => {
    const patterns = calculateIndustryPatterns(records);

    expect(patterns[0]).toMatchObject({
      industry: 'Restaurants',
      distinctClaimCount: 1,
      totalDistinctClaims: 2,
    });
    expect(patterns.find((pattern) => pattern.industry === 'Warehousing')?.distinctClaimCount).toBe(1);
  });
});

describe('calculateInjuryConcentrations', () => {
  it('returns leading injury metrics for a selected industry', () => {
    const metrics = calculateInjuryConcentrations(records, 'Warehousing');

    expect(metrics[0]).toMatchObject({
      label: 'Leading nature',
      value: 'Sprain',
      count: 2,
    });
  });
});
