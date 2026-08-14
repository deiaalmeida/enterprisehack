export const REQUIRED_HEADERS = [
  'Industry Code Description',
] as const;

export const OPTIONAL_INJURY_HEADERS = [
  'WCIO Nature of Injury Description',
  'WCIO Cause of Injury Description',
  'WCIO Part of Body Description',
] as const;

export type RequiredHeader = (typeof REQUIRED_HEADERS)[number];
export type OptionalInjuryHeader = (typeof OPTIONAL_INJURY_HEADERS)[number];

export type ClaimRecord = {
  claimIdentifier: string;
  accidentDate: string;
  industryCodeDescription: string;
  natureOfInjury?: string;
  causeOfInjury?: string;
  partOfBody?: string;
};

export type ValidationIssue = {
  row: number;
  field: string;
  message: string;
};

export type CsvValidationResult = {
  records: ClaimRecord[];
  rowCount: number;
  requiredMissing: RequiredHeader[];
  optionalMissing: OptionalInjuryHeader[];
  issues: ValidationIssue[];
  headers: string[];
  usesSyntheticClaimIdentifiers: boolean;
  hasAccidentDate: boolean;
  unknownIndustryRows: number;
  ready: boolean;
};

export type IndustryPattern = {
  industry: string;
  distinctClaimCount: number;
  percentageOfTotal: number;
  totalDistinctClaims: number;
  rank: number;
};

export type InjuryMetric = {
  label: string;
  value: string;
  count: number;
  percentage: number;
};

export type Explanation = {
  aiAvailable: boolean;
  executiveSummary: string;
  hypotheses: string[];
  suggestedInvestigation: string;
  limitation: string;
  payload: AggregateExplanationPayload;
};

export type AggregateExplanationPayload = {
  patternTitle: string;
  industry: string;
  distinctClaimCount: number;
  percentageOfTotal: number;
  totalDistinctClaims: number;
  rank: number;
  evidence: {
    metric: string;
    value: string;
  }[];
};

export const ACTION_STATUSES = [
  'Draft',
  'Under Review',
  'Approved',
  'In Progress',
  'Closed',
  'Rejected',
] as const;

export type ActionStatus = (typeof ACTION_STATUSES)[number];

export type ActionRecord = {
  id: string;
  patternTitle: string;
  supportingEvidence: string;
  suggestedInvestigation: string;
  owner: string;
  priority: 'Low' | 'Medium' | 'High';
  dueDate: string;
  status: ActionStatus;
  reviewerComments: string;
  createdDate: string;
};
