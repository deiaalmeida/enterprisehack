import { ClaimRecord, IndustryPattern, InjuryMetric } from '../types';

export function calculateIndustryPatterns(records: ClaimRecord[]): IndustryPattern[] {
  const totalClaims = new Set(records.map((record) => record.claimIdentifier)).size;
  const industryClaims = new Map<string, Set<string>>();

  records.forEach((record) => {
    const claims = industryClaims.get(record.industryCodeDescription) ?? new Set<string>();
    claims.add(record.claimIdentifier);
    industryClaims.set(record.industryCodeDescription, claims);
  });

  return Array.from(industryClaims.entries())
    .map(([industry, claims]) => ({
      industry,
      distinctClaimCount: claims.size,
      percentageOfTotal: totalClaims === 0 ? 0 : (claims.size / totalClaims) * 100,
      totalDistinctClaims: totalClaims,
      rank: 0,
    }))
    .sort((a, b) => b.distinctClaimCount - a.distinctClaimCount || a.industry.localeCompare(b.industry))
    .map((pattern, index) => ({ ...pattern, rank: index + 1 }));
}

export function calculateInjuryConcentrations(
  records: ClaimRecord[],
  industry: string,
): InjuryMetric[] {
  const scopedRecords = records.filter((record) => record.industryCodeDescription === industry);

  return [
    leadingMetric('Leading nature', scopedRecords.map((record) => record.natureOfInjury)),
    leadingMetric('Leading cause', scopedRecords.map((record) => record.causeOfInjury)),
    leadingMetric('Leading body part', scopedRecords.map((record) => record.partOfBody)),
  ];
}

function leadingMetric(label: string, values: Array<string | undefined>): InjuryMetric {
  const counts = new Map<string, number>();
  values.filter(Boolean).forEach((value) => counts.set(value!, (counts.get(value!) ?? 0) + 1));
  const total = Array.from(counts.values()).reduce((sum, count) => sum + count, 0);
  const [value = 'Unavailable', count = 0] =
    Array.from(counts.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0] ?? [];

  return {
    label,
    value,
    count,
    percentage: total === 0 ? 0 : (count / total) * 100,
  };
}

export function formatPercentage(value: number): string {
  return `${value.toFixed(1)}%`;
}
