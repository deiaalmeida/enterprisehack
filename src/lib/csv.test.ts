import { describe, expect, it } from 'vitest';
import { parseClaimsCsv } from './csv';

describe('parseClaimsCsv', () => {
  it('validates required headers', () => {
    const result = parseClaimsCsv('Claim Identifier,Accident Date\nA-1,2024-01-01');

    expect(result.ready).toBe(false);
    expect(result.requiredMissing).toContain('Industry Code Description');
  });

  it('loads valid rows and reports optional missing columns without blocking core analysis', () => {
    const result = parseClaimsCsv(
      ' claim_identifier , accident_date , industry_desc \nA-1,2024-01-01,Warehousing',
    );

    expect(result.ready).toBe(true);
    expect(result.records).toHaveLength(1);
    expect(result.optionalMissing).toContain('WCIO Nature of Injury Description');
  });

  it('accepts the baseline demo schema with only industry_desc', () => {
    const result = parseClaimsCsv('industry_desc\nWarehousing\nRestaurants');

    expect(result.ready).toBe(true);
    expect(result.records).toHaveLength(2);
    expect(result.usesSyntheticClaimIdentifiers).toBe(true);
  });

  it('maps NY workers compensation snake-case injury headers', () => {
    const result = parseClaimsCsv(
      'claim_identifier,accident_date,industry_desc,wcio_nature_of_injury_desc,wcio_cause_of_injury_desc,wcio_pob_desc\nA-1,2024-01-01,Warehousing,Sprain,Slip,Back',
    );

    expect(result.ready).toBe(true);
    expect(result.optionalMissing).toEqual([]);
    expect(result.records[0]).toMatchObject({
      natureOfInjury: 'Sprain',
      causeOfInjury: 'Slip',
      partOfBody: 'Back',
    });
  });

  it('includes blank industry rows as unknown without blocking valid rows', () => {
    const result = parseClaimsCsv(
      'claim_identifier,accident_date,industry_desc\nA-1,2024-01-01,\nA-2,2024-01-02,Warehousing',
    );

    expect(result.ready).toBe(true);
    expect(result.records).toHaveLength(2);
    expect(result.unknownIndustryRows).toBe(1);
    expect(result.records[0].industryCodeDescription).toBe('Unknown / Unspecified');
    expect(result.issues).toEqual([]);
  });

  it('analyzes all rows as unknown when all industry rows are blank', () => {
    const result = parseClaimsCsv('claim_identifier,accident_date,industry_desc\nA-1,2024-01-01,');

    expect(result.ready).toBe(true);
    expect(result.records).toHaveLength(1);
    expect(result.unknownIndustryRows).toBe(1);
    expect(result.records[0].industryCodeDescription).toBe('Unknown / Unspecified');
  });

  it('blocks invalid required row values', () => {
    const result = parseClaimsCsv(
      'Claim Identifier,Accident Date,Industry Code Description\nA-1,not-a-date,Warehousing',
    );

    expect(result.ready).toBe(false);
    expect(result.issues[0].field).toBe('Accident Date');
  });
});
