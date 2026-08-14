import Papa from 'papaparse';
import {
  ClaimRecord,
  CsvValidationResult,
  OPTIONAL_INJURY_HEADERS,
  OptionalInjuryHeader,
  REQUIRED_HEADERS,
  RequiredHeader,
} from '../types';

type KnownHeader = RequiredHeader | OptionalInjuryHeader | 'Claim Identifier' | 'Accident Date';

const headerAliases: Record<string, KnownHeader> = {
  'claim identifier': 'Claim Identifier',
  'claim id': 'Claim Identifier',
  'claim number': 'Claim Identifier',
  'claimidentifier': 'Claim Identifier',
  'claimid': 'Claim Identifier',
  'claimnumber': 'Claim Identifier',
  'accident date': 'Accident Date',
  'accidentdate': 'Accident Date',
  'date of accident': 'Accident Date',
  'industry code description': 'Industry Code Description',
  'industry description': 'Industry Code Description',
  'industry desc': 'Industry Code Description',
  'industry': 'Industry Code Description',
  'industrydesc': 'Industry Code Description',
  'wcio nature of injury description': 'WCIO Nature of Injury Description',
  'wcio nature of injury desc': 'WCIO Nature of Injury Description',
  'wcio nature injury desc': 'WCIO Nature of Injury Description',
  'nature of injury': 'WCIO Nature of Injury Description',
  'nature injury': 'WCIO Nature of Injury Description',
  'wcio cause of injury description': 'WCIO Cause of Injury Description',
  'wcio cause of injury desc': 'WCIO Cause of Injury Description',
  'wcio cause injury desc': 'WCIO Cause of Injury Description',
  'cause of injury': 'WCIO Cause of Injury Description',
  'cause injury': 'WCIO Cause of Injury Description',
  'wcio part of body description': 'WCIO Part of Body Description',
  'wcio pob desc': 'WCIO Part of Body Description',
  'wcio part of body desc': 'WCIO Part of Body Description',
  'part of body': 'WCIO Part of Body Description',
  'body part': 'WCIO Part of Body Description',
};

const canonicalize = (value: string) =>
  value
    .replace(/^\uFEFF/, '')
    .trim()
    .replace(/[_-]+/g, ' ')
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .toLowerCase();

export function normalizeHeader(header: string): string {
  return headerAliases[canonicalize(header)] ?? header.trim();
}

export function parseClaimsCsv(csvText: string): CsvValidationResult {
  const parsed = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: normalizeHeader,
  });

  const headers = parsed.meta.fields ?? [];
  const hasClaimIdentifier = headers.includes('Claim Identifier');
  const hasAccidentDate = headers.includes('Accident Date');
  const requiredMissing = REQUIRED_HEADERS.filter(
    (header) => !headers.includes(header),
  ) as RequiredHeader[];
  const optionalMissing = OPTIONAL_INJURY_HEADERS.filter(
    (header) => !headers.includes(header),
  ) as OptionalInjuryHeader[];

  const issues = parsed.errors
    .filter((error) => error.code !== 'UndetectableDelimiter')
    .map((error) => ({
      row: (error.row ?? 0) + 2,
      field: 'CSV structure',
      message: error.message,
    }));

  if (requiredMissing.length > 0) {
    return {
      records: [],
      rowCount: parsed.data.length,
      requiredMissing,
      optionalMissing,
      issues,
      headers,
      usesSyntheticClaimIdentifiers: !hasClaimIdentifier,
      hasAccidentDate,
      unknownIndustryRows: 0,
      ready: false,
    };
  }

  const records: ClaimRecord[] = [];
  let unknownIndustryRows = 0;

  parsed.data.forEach((row, index) => {
    const rowNumber = index + 2;
    const claimIdentifier = hasClaimIdentifier
      ? clean(row['Claim Identifier'])
      : `uploaded-row-${rowNumber}`;
    const accidentDate = hasAccidentDate ? clean(row['Accident Date']) : '';
    let industryCodeDescription = clean(row['Industry Code Description']);

    if (hasClaimIdentifier && !claimIdentifier) {
      issues.push({
        row: rowNumber,
        field: 'Claim Identifier',
        message: 'Claim Identifier is empty; this row cannot be counted as a distinct claim.',
      });
    }

    if (hasAccidentDate && !accidentDate) {
      issues.push({
        row: rowNumber,
        field: 'Accident Date',
        message: 'Accident Date is empty.',
      });
    } else if (hasAccidentDate && Number.isNaN(Date.parse(accidentDate))) {
      issues.push({
        row: rowNumber,
        field: 'Accident Date',
        message: 'Accident Date must be parseable.',
      });
    }

    if (!industryCodeDescription) {
      unknownIndustryRows += 1;
      industryCodeDescription = 'Unknown / Unspecified';
    }

    const validDate = !hasAccidentDate || (accidentDate && !Number.isNaN(Date.parse(accidentDate)));
    if (claimIdentifier && industryCodeDescription && validDate) {
      records.push({
        claimIdentifier,
        accidentDate,
        industryCodeDescription,
        natureOfInjury: clean(row['WCIO Nature of Injury Description']) || undefined,
        causeOfInjury: clean(row['WCIO Cause of Injury Description']) || undefined,
        partOfBody: clean(row['WCIO Part of Body Description']) || undefined,
      });
    }
  });

  return {
    records,
    rowCount: parsed.data.length,
    requiredMissing,
    optionalMissing,
    issues,
    headers,
    usesSyntheticClaimIdentifiers: !hasClaimIdentifier,
    hasAccidentDate,
    unknownIndustryRows,
    ready: issues.length === 0 && records.length > 0,
  };
}

function clean(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}
