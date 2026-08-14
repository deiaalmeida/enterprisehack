import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Check,
  ClipboardList,
  FileUp,
  Loader2,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { calculateIndustryPatterns, calculateInjuryConcentrations, formatPercentage } from './lib/analysis';
import { loadActions, saveActions, updateActionStatus } from './lib/actions';
import { parseClaimsCsv } from './lib/csv';
import { requestExplanation } from './lib/explanation';
import { demoCsv } from './demoData';
import {
  ACTION_STATUSES,
  ActionRecord,
  CsvValidationResult,
  Explanation,
  IndustryPattern,
  OPTIONAL_INJURY_HEADERS,
} from './types';

const emptyValidation: CsvValidationResult = {
  records: [],
  rowCount: 0,
  requiredMissing: [],
  optionalMissing: [],
  issues: [],
  headers: [],
  usesSyntheticClaimIdentifiers: false,
  hasAccidentDate: false,
  unknownIndustryRows: 0,
  ready: false,
};

const chartColors = ['#0f766e', '#b7791f', '#4c6378', '#9f1239', '#1f6feb'];

export default function App() {
  const [validation, setValidation] = useState<CsvValidationResult>(emptyValidation);
  const [selectedIndustry, setSelectedIndustry] = useState<string>('');
  const [explanation, setExplanation] = useState<Explanation | null>(null);
  const [actions, setActions] = useState<ActionRecord[]>(() => loadActions());
  const [owner, setOwner] = useState('Claims Operations Manager');
  const [priority, setPriority] = useState<ActionRecord['priority']>('High');
  const [dueDate, setDueDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() + 14);
    return date.toISOString().slice(0, 10);
  });
  const [reviewerComments, setReviewerComments] = useState('');
  const [isExplaining, setIsExplaining] = useState(false);

  const patterns = useMemo(
    () => calculateIndustryPatterns(validation.records),
    [validation.records],
  );

  const selectedPattern = useMemo(
    () => patterns.find((pattern) => pattern.industry === selectedIndustry) ?? patterns[0],
    [patterns, selectedIndustry],
  );

  const injuryMetrics = useMemo(
    () =>
      selectedPattern
        ? calculateInjuryConcentrations(validation.records, selectedPattern.industry)
        : [],
    [selectedPattern, validation.records],
  );

  useEffect(() => {
    if (patterns.length > 0 && !patterns.some((pattern) => pattern.industry === selectedIndustry)) {
      setSelectedIndustry(patterns[0].industry);
    }
  }, [patterns, selectedIndustry]);

  useEffect(() => {
    saveActions(actions);
  }, [actions]);

  async function handleFile(file: File) {
    const csvText = await file.text();
    applyCsv(csvText);
  }

  function applyCsv(csvText: string) {
    const result = parseClaimsCsv(csvText);
    setValidation(result);
    setExplanation(null);
    setReviewerComments('');
    setSelectedIndustry('');
  }

  async function explainPattern(pattern: IndustryPattern) {
    setIsExplaining(true);
    const result = await requestExplanation(pattern);
    setExplanation(result);
    setIsExplaining(false);
  }

  function createAction(status: ActionRecord['status']) {
    if (!selectedPattern || !explanation) {
      return;
    }

    const action: ActionRecord = {
      id: crypto.randomUUID(),
      patternTitle: `Largest claim concentration: ${selectedPattern.industry}`,
      supportingEvidence: `${selectedPattern.distinctClaimCount} distinct claims, ${formatPercentage(selectedPattern.percentageOfTotal)} of total distinct claims, ranked #${selectedPattern.rank} by absolute claim volume.`,
      suggestedInvestigation: explanation.suggestedInvestigation,
      owner,
      priority,
      dueDate,
      status,
      reviewerComments,
      createdDate: new Date().toISOString(),
    };

    setActions((current) => [action, ...current]);
    setReviewerComments('');
  }

  function changeActionStatus(id: string, status: ActionRecord['status'], comments: string) {
    setActions((current) => updateActionStatus(current, id, status, comments));
  }

  return (
    <main className="min-h-screen bg-[#f7f8f5]">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-signal">
              Aggregate claims operations intelligence
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-normal text-ink">
              XRose Claims Analysis
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-steel">
              Upload New York Workers Compensation CSV data, review traceable claim concentrations, and turn a reviewed pattern into accountable follow-up work.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-md border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-900">
            <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
            Aggregate metrics only. No individual claim records are sent to AI.
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-5 px-5 py-5 lg:grid-cols-[360px_1fr]">
        <aside className="space-y-5">
          <Panel title="CSV Intake" icon={<FileUp className="h-5 w-5" />}>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-ink">Claims CSV</span>
              <input
                className="focus-ring block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                type="file"
                accept=".csv,text/csv"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void handleFile(file);
                }}
              />
            </label>
            <button
              type="button"
              className="focus-ring mt-3 inline-flex w-full items-center justify-center gap-2 rounded-md bg-ink px-3 py-2 text-sm font-semibold text-white hover:bg-slate-700"
              onClick={() => applyCsv(demoCsv)}
            >
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              Load 12-Row Demo Dataset
            </button>
            <Readiness validation={validation} />
          </Panel>

          <Panel title="Action Tracker" icon={<ClipboardList className="h-5 w-5" />}>
            <p className="text-sm text-steel">
              Prototype persistence uses browser localStorage for action records only.
            </p>
            <div className="mt-4 space-y-3">
              {actions.length === 0 ? (
                <p className="rounded-md border border-dashed border-slate-300 p-3 text-sm text-steel">
                  No reviewed actions yet.
                </p>
              ) : (
                actions.map((action) => (
                  <ActionCard key={action.id} action={action} onStatusChange={changeActionStatus} />
                ))
              )}
            </div>
          </Panel>
        </aside>

        <section className="space-y-5">
          {!validation.ready ? (
            <EmptyDashboard />
          ) : (
            <>
              <Panel title="Ranked Claim Concentrations" icon={<BarChart3 className="h-5 w-5" />}>
                <div className="mb-4 grid gap-3 md:grid-cols-4">
                  <Metric label="Parsed rows" value={String(validation.rowCount)} />
                  <Metric label="Analyzed rows" value={String(validation.records.length)} />
                  <Metric label="Unknown industry" value={String(validation.unknownIndustryRows)} />
                  <Metric label="Industry groups" value={String(patterns.length)} />
                </div>
                <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
                  <div className="h-[320px] min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={patterns} layout="vertical" margin={{ left: 20, right: 30 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                        <XAxis type="number" allowDecimals={false} />
                        <YAxis
                          type="category"
                          dataKey="industry"
                          width={170}
                          tick={{ fontSize: 12 }}
                          interval={0}
                        />
                        <Tooltip
                          formatter={(value) => [`${value} distinct claims`, 'Claim concentration']}
                          labelFormatter={(label) => String(label)}
                        />
                        <Bar dataKey="distinctClaimCount" radius={[0, 4, 4, 0]}>
                          {patterns.map((pattern, index) => (
                            <Cell
                              key={pattern.industry}
                              fill={chartColors[index % chartColors.length]}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-ink" htmlFor="industry-select">
                      Selected aggregate pattern
                    </label>
                    <select
                      id="industry-select"
                      className="focus-ring mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                      value={selectedPattern?.industry ?? ''}
                      onChange={(event) => {
                        setSelectedIndustry(event.target.value);
                        setExplanation(null);
                      }}
                    >
                      {patterns.map((pattern) => (
                        <option key={pattern.industry} value={pattern.industry}>
                          #{pattern.rank} {pattern.industry}
                        </option>
                      ))}
                    </select>

                    {selectedPattern ? <PatternEvidence pattern={selectedPattern} /> : null}
                  </div>
                </div>
              </Panel>

              {selectedPattern ? (
                <div className="grid gap-5 xl:grid-cols-2">
                  <Panel title="Injury Concentration" icon={<ShieldCheck className="h-5 w-5" />}>
                    {validation.optionalMissing.length > 0 ? (
                      <div className="space-y-2">
                        {OPTIONAL_INJURY_HEADERS.map((header) =>
                          validation.optionalMissing.includes(header) ? (
                            <Unavailable key={header} column={header} />
                          ) : null,
                        )}
                      </div>
                    ) : (
                      <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1 2xl:grid-cols-3">
                        {injuryMetrics.map((metric) => (
                          <div key={metric.label} className="rounded-md border border-slate-200 bg-white p-3">
                            <p className="text-xs font-semibold uppercase tracking-wide text-steel">
                              {metric.label}
                            </p>
                            <p className="mt-2 text-sm font-semibold text-ink">{metric.value}</p>
                            <p className="mt-1 text-xs text-steel">
                              {metric.count} claims, {formatPercentage(metric.percentage)} of selected industry
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </Panel>

                  <Panel title="Explanation and Review" icon={<ClipboardList className="h-5 w-5" />}>
                    <button
                      type="button"
                      className="focus-ring inline-flex items-center gap-2 rounded-md bg-signal px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-400"
                      disabled={isExplaining}
                      onClick={() => void explainPattern(selectedPattern)}
                    >
                      {isExplaining ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      )}
                      Generate Explanation
                    </button>

                    {explanation ? (
                      <div className="mt-4 space-y-4">
                        <div className={`rounded-md border px-3 py-2 text-sm ${explanation.aiAvailable ? 'border-teal-200 bg-teal-50 text-teal-900' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>
                          {explanation.aiAvailable ? 'RocketRide explanation available.' : 'AI unavailable. Showing deterministic summary.'}
                        </div>
                        <TextBlock title="Executive Summary" text={explanation.executiveSummary} />
                        <div>
                          <p className="text-sm font-semibold text-ink">Hypotheses for investigation</p>
                          <ul className="mt-2 space-y-2 text-sm leading-6 text-steel">
                            {explanation.hypotheses.map((hypothesis) => (
                              <li key={hypothesis}>{hypothesis}</li>
                            ))}
                          </ul>
                        </div>
                        <TextBlock title="Suggested Investigation" text={explanation.suggestedInvestigation} />
                        <TextBlock title="Analytical Limitation" text={explanation.limitation} />

                        <div className="grid gap-3 sm:grid-cols-3">
                          <label className="block">
                            <span className="text-sm font-medium text-ink">Owner</span>
                            <input
                              className="focus-ring mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                              value={owner}
                              onChange={(event) => setOwner(event.target.value)}
                            />
                          </label>
                          <label className="block">
                            <span className="text-sm font-medium text-ink">Priority</span>
                            <select
                              className="focus-ring mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                              value={priority}
                              onChange={(event) => setPriority(event.target.value as ActionRecord['priority'])}
                            >
                              <option>High</option>
                              <option>Medium</option>
                              <option>Low</option>
                            </select>
                          </label>
                          <label className="block">
                            <span className="text-sm font-medium text-ink">Due date</span>
                            <input
                              className="focus-ring mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                              type="date"
                              value={dueDate}
                              onChange={(event) => setDueDate(event.target.value)}
                            />
                          </label>
                        </div>
                        <label className="block">
                          <span className="text-sm font-medium text-ink">Reviewer comments</span>
                          <textarea
                            className="focus-ring mt-1 min-h-20 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                            value={reviewerComments}
                            onChange={(event) => setReviewerComments(event.target.value)}
                          />
                        </label>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            className="focus-ring inline-flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-ink hover:bg-slate-50"
                            onClick={() => createAction('Under Review')}
                          >
                            <ClipboardList className="h-4 w-4" aria-hidden="true" />
                            Save for Review
                          </button>
                          <button
                            type="button"
                            className="focus-ring inline-flex items-center gap-2 rounded-md bg-signal px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800"
                            onClick={() => createAction('Approved')}
                          >
                            <Check className="h-4 w-4" aria-hidden="true" />
                            Approve Action
                          </button>
                          <button
                            type="button"
                            className="focus-ring inline-flex items-center gap-2 rounded-md bg-berry px-3 py-2 text-sm font-semibold text-white hover:bg-rose-800"
                            onClick={() => createAction('Rejected')}
                          >
                            <X className="h-4 w-4" aria-hidden="true" />
                            Reject
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-4 rounded-md border border-dashed border-slate-300 p-3 text-sm text-steel">
                        Generate an explanation to create a reviewed action from aggregate evidence.
                      </p>
                    )}
                  </Panel>
                </div>
              ) : null}
            </>
          )}
        </section>
      </div>
    </main>
  );
}

function Panel({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-md border border-slate-200 bg-white p-4 shadow-panel">
      <div className="mb-4 flex items-center gap-2 text-ink">
        {icon}
        <h2 className="text-base font-semibold">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function Readiness({ validation }: { validation: CsvValidationResult }) {
  if (validation.rowCount === 0 && validation.headers.length === 0) {
    return (
      <p className="mt-4 rounded-md border border-dashed border-slate-300 p-3 text-sm text-steel">
        Upload a CSV or load the demo dataset.
      </p>
    );
  }

  return (
    <div className="mt-4 space-y-3">
      <div className={`flex items-start gap-2 rounded-md border px-3 py-2 text-sm ${validation.ready ? 'border-teal-200 bg-teal-50 text-teal-900' : 'border-rose-200 bg-rose-50 text-rose-900'}`}>
        {validation.ready ? <Check className="mt-0.5 h-4 w-4" /> : <AlertTriangle className="mt-0.5 h-4 w-4" />}
        <span>
          {validation.ready
            ? `${validation.records.length} valid rows loaded from ${validation.rowCount} parsed rows.`
            : validation.requiredMissing.length === 0 && validation.records.length === 0
              ? 'No valid industry rows were found.'
              : 'Dataset is not ready for downstream analysis.'}
        </span>
      </div>

      {validation.requiredMissing.length > 0 ? (
        <IssueList
          title="Missing required headers"
          items={validation.requiredMissing.map((header) => `${header} is required.`)}
        />
      ) : null}

      {validation.issues.length > 0 ? (
        <IssueList
          title="Row-level validation errors"
          items={validation.issues.slice(0, 8).map((issue) => `Row ${issue.row}: ${issue.field} - ${issue.message}`)}
        />
      ) : null}

      {validation.unknownIndustryRows > 0 ? (
        <p className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-900">
          {validation.unknownIndustryRows} rows had blank industry_desc and are included as Unknown / Unspecified.
        </p>
      ) : null}

      {validation.optionalMissing.length > 0 && validation.requiredMissing.length === 0 ? (
        <IssueList
          title="Optional analysis disabled"
          items={validation.optionalMissing.map(
            (header) => `This analysis is unavailable because the uploaded dataset does not contain ${header}.`,
          )}
        />
      ) : null}

      {validation.ready && validation.usesSyntheticClaimIdentifiers ? (
        <p className="rounded-md border border-blue-200 bg-blue-50 p-3 text-sm leading-6 text-blue-900">
          Claim Identifier was not supplied, so the dashboard counts valid industry rows for this upload.
        </p>
      ) : null}
    </div>
  );
}

function IssueList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <p className="text-sm font-semibold text-ink">{title}</p>
      <ul className="mt-1 space-y-1 text-sm leading-5 text-steel">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

function EmptyDashboard() {
  return (
    <section className="rounded-md border border-dashed border-slate-300 bg-white p-8 text-center">
      <BarChart3 className="mx-auto h-10 w-10 text-steel" aria-hidden="true" />
      <h2 className="mt-3 text-lg font-semibold text-ink">Upload a valid CSV to begin analysis</h2>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-steel">
        Required industry headers are industry_desc or Industry Code Description. Claim Identifier and Accident Date are used when present, but the demo can aggregate valid industry rows without them.
      </p>
    </section>
  );
}

function PatternEvidence({ pattern }: { pattern: IndustryPattern }) {
  return (
    <div className="mt-4 space-y-3">
      <Metric label="Distinct claims" value={String(pattern.distinctClaimCount)} />
      <Metric label="Percentage of total" value={formatPercentage(pattern.percentageOfTotal)} />
      <Metric label="Total distinct claims" value={String(pattern.totalDistinctClaims)} />
      <p className="rounded-md border border-slate-200 bg-slate-50 p-3 text-sm leading-6 text-steel">
        Supporting evidence groups valid rows by industry and ranks segments by absolute claim volume. When Claim Identifier is present, duplicate claim identifiers are counted once. This ranking is not an industry risk rate.
      </p>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-slate-200 bg-white p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-steel">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-ink">{value}</p>
    </div>
  );
}

function Unavailable({ column }: { column: string }) {
  return (
    <p className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-900">
      This analysis is unavailable because the uploaded dataset does not contain {column}.
    </p>
  );
}

function TextBlock({ title, text }: { title: string; text: string }) {
  return (
    <div>
      <p className="text-sm font-semibold text-ink">{title}</p>
      <p className="mt-1 text-sm leading-6 text-steel">{text}</p>
    </div>
  );
}

function ActionCard({
  action,
  onStatusChange,
}: {
  action: ActionRecord;
  onStatusChange: (id: string, status: ActionRecord['status'], comments: string) => void;
}) {
  const [comments, setComments] = useState(action.reviewerComments);

  return (
    <article className="rounded-md border border-slate-200 bg-slate-50 p-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-ink">{action.patternTitle}</p>
          <p className="mt-1 text-xs text-steel">
            {action.owner} · {action.priority} · Due {action.dueDate}
          </p>
        </div>
        <span className="rounded-md bg-white px-2 py-1 text-xs font-semibold text-ink">
          {action.status}
        </span>
      </div>
      <p className="mt-2 text-xs leading-5 text-steel">{action.supportingEvidence}</p>
      <label className="mt-3 block">
        <span className="text-xs font-medium text-ink">Comments</span>
        <textarea
          className="focus-ring mt-1 min-h-16 w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs"
          value={comments}
          onChange={(event) => setComments(event.target.value)}
        />
      </label>
      <select
        className="focus-ring mt-2 w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs"
        value={action.status}
        onChange={(event) => onStatusChange(action.id, event.target.value as ActionRecord['status'], comments)}
      >
        {ACTION_STATUSES.map((status) => (
          <option key={status}>{status}</option>
        ))}
      </select>
    </article>
  );
}
