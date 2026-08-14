## Executive Summary

XRose Claims Pattern Intelligence will help claims operations teams turn New York Workers’ Compensation claims CSV data into explainable, aggregate operational pattern intelligence during a one-day enterprise AI hackathon demo. The opportunity is to give claims, safety, risk, and governance stakeholders a fast way to identify portfolio-level claim concentrations, review supporting evidence, and convert findings into accountable follow-up actions without framing the product as fraud detection or individual claim adjudication.

The product will provide a focused React/Vite web experience: users upload a CSV, validate required fields, run deterministic aggregate calculations, view evidence-backed dashboard patterns, generate a grounded RocketRide explanation when available, review suggested actions, approve follow-up work, and persist action tracker records locally for the prototype. The system will remain usable when RocketRide is unavailable by presenting deterministic summaries and clearly labeling AI as unavailable.

The key beneficiaries are Claims Operations Managers, Claims Analysts, Safety or Risk Managers, Action Item Owners, and Data Governance Reviewers. The value proposition is a demonstrable, governed workflow that produces traceable aggregate insights, prevents claim-level AI transmission, and supports human-reviewed operational investigation rather than automated claim decisions.

---

## Business Objectives and Success Criteria

| Objective | How the Product Delivers | Success Criteria | Measurement Method |
|-----------|--------------------------|------------------|--------------------|
| Demonstrate a complete claims-operations insight-to-action workflow | Provides CSV upload, validation, deterministic analysis, dashboard evidence, explanation, human review, approved action, and persistent tracker in one focused experience | Complete one CSV-to-approved-action workflow in under **3 minutes** during the demo | Timed facilitator run using the demo dataset and recorded start/end checkpoints |
| Produce traceable aggregate pattern intelligence | Counts distinct claim identifiers by industry and displays supporting aggregate evidence before any action is created | Display at least **1 traceable claims pattern** with count, percentage of total, and supporting evidence | Demo checklist verifies pattern title, calculation method, total distinct claims, and evidence display |
| Handle realistic prototype data volume | Uses browser CSV parsing patterns designed for header handling, empty-line skipping, and large-file responsiveness | Process at least **25,000 records** without blocking downstream analysis when required headers are valid | Test fixture import result showing accepted row count, validation summary, and successful dashboard rendering |
| Preserve human-reviewed follow-up work | Stores approved action tracker records locally for the prototype | Preserve **100% of approved actions** after page refresh within the same browser profile | Manual refresh test comparing approved action count before and after reload |
| Enforce aggregate-only AI governance | Sends only calculated aggregate pattern metrics to RocketRide and keeps individual claim records out of AI prompts | Send **0 individual claim records** to RocketRide in all AI explanation attempts | Governance review of generated AI payload shape and demo audit checklist |
| Maintain demo continuity during AI outage | Uses deterministic summary templates when RocketRide endpoint, authentication, or runtime call fails | Continue dashboard and action workflow in **100% of simulated RocketRide failures** | Failure-mode demo test with AI unavailable indicator and deterministic summary displayed |

---

## Personas and Stakeholders

| Name | Type | Role | Goals | Pain Points | How Served |
|------|------|------|-------|-------------|------------|
| Claims Operations Manager | Persona | Reviews portfolio-level claims patterns and approves investigation actions | Identify the largest aggregate claim concentrations and approve appropriate operational follow-up | Needs fast, explainable evidence without misleading risk or fraud language | Receives ranked aggregate patterns, supporting evidence, grounded explanations, and approve/reject workflow |
| Claims Analyst | Persona | Uploads data, validates metrics, and investigates aggregate segments | Import CSV data, resolve validation errors, confirm calculations, and prepare investigation actions | CSV field quality, missing columns, and manual spreadsheet analysis slow insight generation | Gets header validation, row-level error reporting, deterministic metrics, and evidence-backed dashboard views |
| Safety or Risk Manager | Persona | Reviews recurring injury causes and determines whether safety analysis or outreach is warranted | Understand recurring injury nature, cause, and body-part concentrations for selected industries | Needs injury trends without unsupported causation or exposure-adjusted risk claims | Receives optional injury concentration analysis when enrichment columns are present |
| Action Item Owner | Persona | Owns and updates approved follow-up work | Track priority, due date, comments, and status through completion | Follow-up items can be lost after a demo or disconnected from the original evidence | Uses persistent action records with owner, priority, due date, status, and supporting evidence |
| Data Governance Reviewer | Persona | Verifies that individual claim records are not transmitted to AI services | Confirm aggregate-only data handling and human review of AI suggestions | AI explanations can create governance risk if raw claim data or overclaims are included | Reviews explicit AI boundaries, deterministic source-of-truth metrics, and aggregate-only payload expectations |
| Hackathon Sponsor | Stakeholder | Sponsors the one-day enterprise AI demo | See a credible, end-to-end product story that balances AI value with governance | Demo failure risk if setup, data processing, or AI dependency is brittle | Receives Daytona-compatible execution path, deterministic fallback, and measurable demo success gates |
| Engineering Delivery Team | Stakeholder | Builds and tests the prototype | Implement the agreed stack and feature order within one day | Scope creep and unresolved RocketRide details can threaten delivery | Gets prioritized requirements, deferrable historical-change scope, and explicit integration assumptions |
| Enterprise Governance/Compliance Sponsor | Stakeholder | Oversees appropriate data and AI usage for internal demo | Ensure no claim-level records are transmitted and no formal compliance claims are overstated | Public claims data still requires cautious handling and language boundaries | Receives internal-demo governance rules, analytical boundaries, and review checkpoints |

---

## User Stories and Acceptance Criteria

| ID | As a... | I want to... | So that... | Priority | Acceptance Criteria |
|----|---------|--------------|------------|----------|---------------------|
| US-001 | Data Governance Reviewer | have analytical and governance guardrails apply across every feature | the demo avoids unsupported claim conclusions and protects claim-level data from AI transmission | P0 | **Given** any dashboard, explanation, or action is shown, **when** the system labels findings, **then** it uses approved language such as “largest claim concentration,” “associated with,” “difference from baseline,” and “requires investigation.” **Given** any AI explanation is requested, **when** the payload is prepared, **then** it contains only calculated aggregate pattern metrics and **0** individual claim records. |
| US-002 | Hackathon Sponsor | run the app successfully in Daytona | the team can reliably demonstrate the product in the target environment | P0 | **Given** a clean Daytona workspace, **when** `npm install` completes and the app is started with `npm run dev -- --host 0.0.0.0 --port 5173`, **then** the application is reachable for the demo. **Given** a lightweight component library would slow setup, **when** implementation choices are made, **then** the team uses Tailwind-first UI instead. |
| US-003 | Claims Analyst | upload, normalize, and validate a NYS Workers’ Compensation CSV | invalid files are caught before analysis and valid files can proceed | P0 | **Given** a CSV is uploaded, **when** headers are parsed, **then** the system validates required headers `Claim Identifier`, `Accident Date`, and `Industry Code Description`. **Given** required headers are missing or invalid, **when** validation completes, **then** downstream analysis is blocked and row-level validation errors are shown. **Given** optional enrichment headers are missing, **when** loading completes, **then** the dataset still loads and only related analysis is disabled with the message: “This analysis is unavailable because the uploaded dataset does not contain [column].” |
| US-004 | Claims Analyst | calculate claim concentration deterministically | portfolio patterns can be reviewed without unsupported risk claims | P0 | **Given** a valid dataset, **when** claim concentration is calculated, **then** the system counts distinct `Claim Identifier` values by `Industry Code Description`, calculates each industry’s percentage of total claims, and ranks industries by absolute claim volume. **Given** results are displayed, **when** users review the ranking, **then** the system does not characterize the ranking as industry risk. |
| US-005 | Claims Operations Manager | view dashboard patterns and supporting evidence | I can decide whether an aggregate pattern warrants investigation | P0 | **Given** deterministic results exist, **when** the dashboard loads, **then** it displays at least one traceable claims pattern with count, percentage, and supporting evidence. **Given** chart data is rendered, **when** the user interacts with charts, **then** charts use aggregated metrics rather than raw claim-level records. |
| US-006 | Claims Operations Manager | create and review a suggested investigation action | follow-up work is human-approved before becoming active | P0 | **Given** a dashboard pattern is selected, **when** an action is created, **then** the action includes pattern title, supporting evidence, suggested investigation, owner, priority, due date, status, reviewer comments, and created date. **Given** the action is under review, **when** the manager approves or rejects it, **then** the status changes to Approved or Rejected and reviewer comments are captured. |
| US-007 | Action Item Owner | update persistent action tracker records | approved follow-up work can continue after the demo page refreshes | P0 | **Given** an action has been approved, **when** the browser page refreshes, **then** the approved action remains visible with the same status and core fields. **Given** an action owner updates progress, **when** status changes, **then** allowed statuses include Draft, Under Review, Approved, In Progress, Closed, and Rejected. |
| US-008 | Safety or Risk Manager | analyze injury concentration for a selected industry | recurring injury characteristics can be reviewed for safety analysis or outreach | P0 | **Given** the uploaded dataset contains `WCIO Nature of Injury Description`, `WCIO Cause of Injury Description`, and `WCIO Part of Body Description`, **when** an industry is selected, **then** the system displays the leading nature of injury, cause of injury, and injured body part with count and percentage. **Given** one of these optional columns is missing, **when** the related analysis is requested, **then** only that analysis is disabled and the required unavailable message is shown. |
| US-009 | Claims Analyst | run historical-change analysis when time permits | current-year patterns can be compared to a prior baseline without using incomplete years | P1 | **Given** historical-change analysis is enabled, **when** the system selects periods, **then** it uses the latest complete calendar year as the analysis year, averages the previous three complete years as baseline, and excludes the current incomplete year. **Given** a segment has fewer than **100** claims, **when** historical signal generation is attempted, **then** no historical signal is generated and the insufficiency is explained. |
| US-010 | Claims Operations Manager | receive a grounded RocketRide explanation with deterministic fallback | I can present executive-ready context while retaining calculated metrics as source of truth | P0 | **Given** aggregate pattern metrics are available, **when** RocketRide is available, **then** the system requests an executive summary, two hypotheses, one suggested investigation action, and an analytical-limitation statement. **Given** RocketRide fails or is not configured, **when** an explanation is requested, **then** the app continues with deterministic analysis and clearly labels AI as unavailable. |
| US-011 | Data Governance Reviewer | prevent unsupported individual claim conclusions | users do not infer fraud, causation, liability, eligibility, medical necessity, treatment, benefit entitlement, or individual outcomes | P0 | **Given** any pattern, explanation, or action is generated, **when** text is displayed, **then** it avoids recommendations to accept or deny claims and avoids exposure-adjusted risk-rate language. **Given** an AI suggestion is displayed, **when** an action is created, **then** the user must review and approve it before it enters active follow-up. |

---

## Business Process Overview

### Process 1: CSV Intake, Validation, and Dataset Readiness

Business purpose: This process turns a user-selected NYS Workers’ Compensation CSV into a trusted dataset for aggregate analysis. It protects demo credibility by blocking downstream analysis when required fields are missing while allowing optional enrichment analyses to degrade gracefully.

**Trigger event:** A Claims Analyst uploads a CSV file.

| Step | Participants | Data Inputs | Data Outputs | Decision Points / Exceptions |
|------|--------------|-------------|--------------|------------------------------|
| 1. Select CSV | Claims Analyst | CSV file | File selected for parsing | If no file is selected, no processing begins |
| 2. Normalize headers | Claims Analyst | Header row | Canonical header map | Header whitespace/case variations are normalized where practical |
| 3. Validate required headers | System, Claims Analyst | Canonical header map | Required-header validation result | Missing `Claim Identifier`, `Accident Date`, or `Industry Code Description` blocks downstream analysis |
| 4. Validate rows | System, Claims Analyst | Parsed rows | Row-level validation summary | Field mismatch or invalid required values are shown as row-level errors |
| 5. Check optional enrichment | System | Optional column availability | Enabled/disabled analysis list | Missing optional columns disable only related injury analysis |
| 6. Mark dataset ready | Claims Analyst | Validated aggregate-ready rows | Dataset readiness state | If required validation fails, analyst must fix and re-upload |

**Business outcome achieved:** The product starts analysis only from a validated dataset and gives clear correction guidance for invalid files.

```mermaid
flowchart TD
  A[Claims Analyst uploads CSV] --> B[Normalize column headers]
  B --> C{Required headers present?}
  C -- No --> D[Block analysis and show row-level errors]
  C -- Yes --> E[Validate row values]
  E --> F{Blocking row errors?}
  F -- Yes --> D
  F -- No --> G[Check optional enrichment columns]
  G --> H{Optional columns missing?}
  H -- Yes --> I[Load dataset and disable related analysis]
  H -- No --> J[Load full analysis dataset]
  I --> K[Dataset ready for aggregate analysis]
  J --> K
```

### Process 2: Aggregate Pattern Analysis and Evidence Review

Business purpose: This process converts validated claim records into aggregate operational patterns without implying fraud, causation, liability, claim eligibility, or exposure-adjusted risk. It gives managers evidence they can review before creating a human-approved investigation action.

**Trigger event:** A valid dataset is available and the user opens the dashboard.

| Step | Participants | Data Inputs | Data Outputs | Decision Points / Exceptions |
|------|--------------|-------------|--------------|------------------------------|
| 1. Calculate claim concentration | System | Distinct claim identifiers, industry descriptions | Ranked industries by absolute claim volume and percentage | Duplicate claim identifiers are counted once |
| 2. Select pattern | Claims Analyst, Claims Operations Manager | Ranked aggregate results | Selected portfolio pattern | If no valid records exist, dashboard shows empty-state guidance |
| 3. Display evidence | System | Selected pattern metrics | Count, percentage, segment, and supporting aggregate chart | Raw claim-level records are not charted |
| 4. Run optional injury concentration | Safety or Risk Manager | Selected industry and optional WCIO fields | Leading injury nature, cause, and body part | Missing optional fields disable only related analysis |
| 5. Run historical-change analysis when included | Claims Analyst | Complete-year accident dates and segment data | Current value, baseline, absolute/relative difference, segment size | Segments under 100 claims do not generate a historical signal |

**Business outcome achieved:** Users receive traceable, aggregate operational evidence suitable for investigation planning and safety/risk review.

```mermaid
flowchart TD
  A[Validated dataset ready] --> B[Calculate distinct claims by industry]
  B --> C[Rank largest claim concentrations]
  C --> D[User selects aggregate pattern]
  D --> E[Show count, percentage, and evidence]
  E --> F{Optional injury fields present?}
  F -- Yes --> G[Show injury concentration]
  F -- No --> H[Show unavailable analysis message]
  E --> I{Historical analysis enabled?}
  I -- Yes --> J[Compare latest complete year to baseline]
  I -- No --> K[Continue with current pattern evidence]
```

### Process 3: Explanation, Human Review, and Persistent Action Tracking

Business purpose: This process turns an evidence-backed aggregate pattern into accountable follow-up work while keeping deterministic metrics as the source of truth. RocketRide can enrich the narrative, but action creation remains human-reviewed and the prototype remains usable without AI.

**Trigger event:** A Claims Operations Manager or Claims Analyst requests an explanation or creates a suggested action from a dashboard pattern.

| Step | Participants | Data Inputs | Data Outputs | Decision Points / Exceptions |
|------|--------------|-------------|--------------|------------------------------|
| 1. Prepare aggregate explanation package | System, Data Governance Reviewer | Calculated aggregate metrics only | AI-safe aggregate payload | Individual claim records are excluded |
| 2. Request explanation | System | Aggregate metrics | RocketRide explanation or failure result | If RocketRide fails, deterministic summary is used |
| 3. Review suggested action | Claims Operations Manager | Pattern evidence, explanation, suggested investigation | Draft or Under Review action | AI text cannot alter calculated metrics |
| 4. Approve or reject | Claims Operations Manager | Reviewer comments and action fields | Approved or Rejected action | Rejected actions do not become active follow-up |
| 5. Track progress | Action Item Owner | Approved action, owner, priority, due date | In Progress or Closed tracker item | Records persist after refresh in prototype storage |

**Business outcome achieved:** The organization gets a governed insight-to-action loop with traceable evidence, human approval, and persistent follow-up.

```mermaid
sequenceDiagram
  participant Analyst as Claims Analyst
  participant System as XRose Claims Pattern Intelligence
  participant AI as RocketRide or Fallback
  participant Manager as Claims Operations Manager
  participant Owner as Action Item Owner
  Analyst->>System: Select aggregate pattern
  System->>AI: Send aggregate metrics only
  alt AI available
    AI-->>System: Grounded explanation
  else AI unavailable
    System-->>System: Create deterministic summary
  end
  System->>Manager: Present evidence and suggested action
  Manager->>System: Approve or reject with comments
  alt Approved
    System->>Owner: Persist assigned action
  else Rejected
    System->>Manager: Store rejected action record
  end
```

---

## Business Rules and Policies

| Rule | When It Applies | User Experience | Example |
|------|----------------|-----------------|---------|
| Required CSV headers must be present before analysis | Whenever a CSV is uploaded | If `Claim Identifier`, `Accident Date`, or `Industry Code Description` is missing after normalization, the system blocks downstream analysis and shows row-level validation errors where applicable | A CSV without `Accident Date` loads no dashboard and prompts the analyst to fix the file before continuing |
| Optional enrichment columns degrade gracefully | Whenever injury concentration analysis depends on optional WCIO columns | The dataset continues loading, but only the related analysis is disabled with the message: “This analysis is unavailable because the uploaded dataset does not contain [column].” | A file missing `WCIO Cause of Injury Description` still supports claim concentration but disables cause-of-injury analysis |
| Distinct claim identifiers are the counting unit | Whenever claim totals, percentages, or rankings are calculated | Users see counts based on unique `Claim Identifier` values, not raw row counts | If one claim appears in multiple rows, it contributes **1** claim to the industry total |
| Claim concentration is not an industry risk score | Whenever ranked industry results are displayed | Labels use “largest claim concentration” and avoid exposure-adjusted risk-rate language | The dashboard says “Manufacturing has the largest claim concentration” rather than “Manufacturing is the riskiest industry” |
| Analytical boundaries prohibit individual claim conclusions | Whenever patterns, summaries, or actions are generated | The product does not infer fraud, causation, liability, eligibility, medical necessity, treatment, benefit entitlement, or individual claim outcomes | A suggested action may say “Review aggregate segment for operational drivers,” but not “deny these claims” |
| AI receives aggregate metrics only | Whenever RocketRide explanation is requested | The system sends calculated aggregate pattern metrics only and never transmits individual claim records | RocketRide can receive industry name, count, percentage, and baseline values, but not claim-level rows |
| Deterministic metrics remain the source of truth | Whenever RocketRide returns narrative text | AI-generated text may explain or contextualize metrics, but cannot change counts, percentages, rankings, or baseline calculations | If the calculated count is 1,250, the explanation cannot rewrite it to 1,300 |
| AI failure must not stop the demo workflow | Whenever RocketRide is unavailable, unconfigured, or fails | The product continues with deterministic analysis, clearly labels AI as unavailable, and uses a deterministic summary template | During an outage, the dashboard still supports action creation from calculated evidence |
| Human review is required before action activation | Whenever a suggested investigation action is created | Suggested actions start as Draft or Under Review and require approval before becoming active follow-up | A Claims Operations Manager approves an action before an Action Item Owner begins work |
| Prototype persistence is not a production approval database | Whenever localStorage is used for action records | Users can refresh and retain actions for the demo, while stakeholders understand the storage is browser-local and editable | Approved actions persist after refresh in the same browser, but this does not constitute enterprise audit retention |

---

## Success Metrics and KPIs

| Metric | Target | Measurement Method | Timeline | Business Impact |
|--------|--------|--------------------|----------|-----------------|
| **Primary: End-to-end workflow completion** | Complete CSV upload to approved action in under **3 minutes** | Timed demo run from upload selection to approved tracker item | MVP demo on 2026-08-14 | Proves the product can turn data into governed follow-up quickly |
| **Primary: Dataset processing capacity** | Successfully process at least **25,000 records** | Test fixture import and validation summary | MVP demo on 2026-08-14 | Demonstrates realistic prototype-scale claims analysis |
| **Primary: Traceable pattern output** | Display at least **1** traceable aggregate claims pattern | Demo checklist verifies pattern, count, percentage, and evidence | MVP demo on 2026-08-14 | Shows business value without relying solely on AI narrative |
| **Primary: AI resilience** | Continue operating in **100%** of simulated RocketRide failures | Failure-mode test with deterministic summary and AI-unavailable label | MVP demo on 2026-08-14 | Protects the demo from third-party integration uncertainty |
| **Secondary: Action persistence** | Preserve **100%** of approved actions after page refresh in same browser profile | Refresh test comparing approved action fields before and after reload | MVP demo on 2026-08-14 | Supports follow-up continuity during the prototype |
| **Secondary: Required-header enforcement** | Detect **100%** of missing required header test cases | Header validation tests for each required field | MVP demo on 2026-08-14 | Prevents misleading analysis from incomplete files |
| **Secondary: Optional-column graceful degradation** | Continue loading dataset in **100%** of missing optional-column test cases | Tests for each WCIO optional column missing independently | MVP demo on 2026-08-14 | Preserves core value even when enrichment data is incomplete |
| **Guardrail: Claim-level AI transmission** | **0** individual claim records sent to RocketRide | Governance review of AI payload content during demo tests | MVP demo on 2026-08-14 | Reduces data governance risk for internal demo use |
| **Guardrail: Unsupported decision language** | **0** displayed recommendations to accept/deny claims or infer fraud/causation/liability | Content review checklist across dashboards, summaries, and actions | MVP demo on 2026-08-14 | Prevents misuse of aggregate analytics for individual claim decisions |
| **Guardrail: Historical signal threshold** | **0** historical signals generated for segments under **100** claims | Historical-change test with segment sizes below and above threshold | If historical change is included | Avoids overinterpreting small segment changes |

---

## Risks, Assumptions, Dependencies, and Constraints

### Risks

| Risk | Probability | Business Impact | Trigger Conditions | Mitigation | Owner |
|------|-------------|-----------------|-------------------|------------|-------|
| RocketRide endpoint and authentication remain unresolved | High | AI explanation may not run live during the demo | Endpoint URL, authentication method, request schema, or response schema is unavailable by build time | Scaffold adapter and use deterministic summary fallback as P0 behavior | Engineering Delivery Team |
| One-day scope exceeds available build capacity | Medium | Demo may miss advanced analyses or polish | CSV, dashboard, workflow, and AI tasks compete for same-day implementation time | Implement in locked priority order and defer only historical-change analysis if necessary | Product Lead and Engineering Delivery Team |
| CSV data quality varies across user files | Medium | Users may be blocked or confused during upload | Required headers missing, malformed dates, duplicate rows, or field mismatch errors appear | Normalize headers, show row-level validation errors, and provide clear correction guidance | Claims Analyst / Engineering Delivery Team |
| localStorage is mistaken for enterprise workflow persistence | Medium | Stakeholders may overestimate auditability or production readiness | Demo viewers assume persisted actions are authoritative records | Label localStorage as prototype persistence and document production database need for later phases | Product Lead |
| Analytical language is misinterpreted as risk, fraud, or claim decision guidance | Medium | Governance concern or stakeholder rejection | Dashboard or explanation uses unsupported terms such as “risk rate,” “fraud,” or claim denial guidance | Enforce approved language and review all generated/static copy against guardrails | Data Governance Reviewer |
| Browser-only processing may strain very large files beyond prototype target | Low | User experience could degrade for datasets much larger than the target | Files materially exceed the 25,000-record acceptance target | Use worker/chunk parsing where practical and aggregate before charting | Engineering Delivery Team |

### Assumptions

| Assumption | Impact if Wrong | Validation Plan |
|------------|-----------------|-----------------|
| [ASSUMPTION] The demo dataset will include the three required headers exactly or in normalizable form | Upload may block and the demo may require a prepared fixture | Validate a representative CSV before demo start |
| [ASSUMPTION] Role-based permissions can be simulated in the prototype UI | If real authentication is required, workflow scope expands beyond one day | Confirm with sponsor whether simulated roles are acceptable for the hackathon |
| [ASSUMPTION] localStorage capacity is sufficient for action tracker records and lightweight workflow state | If many records or raw datasets are stored, browser limits may be exceeded | Store only tracker/actions and derived state; avoid storing full raw datasets for persistence |
| [ASSUMPTION] Daytona environment supports the locked React/Vite toolchain on demo day | Setup failure could block demonstration | Run `npm install` and the required dev command in Daytona before final demo |
| [ASSUMPTION] Internal demo governance is the appropriate compliance boundary | If formal compliance alignment is required, legal/security review scope expands | Confirm with governance sponsor before representing the demo externally |

### Dependencies

| System/Team | Dependency | Timeline | Impact if Delayed |
|-------------|------------|----------|-------------------|
| RocketRide provider/team | Endpoint URL, authentication method, request schema, and response schema | Needed before live AI integration; fallback supports MVP on 2026-08-14 | Live AI explanation may be unavailable, but deterministic fallback preserves demo |
| Daytona environment | Ability to install dependencies and run Vite on host `0.0.0.0`, port `5173` | Required for MVP demo on 2026-08-14 | Demo execution may need local backup or environment troubleshooting |
| Data/business sponsor | Representative NYS Workers’ Compensation CSV fixture | Required before final demo rehearsal | Validation and calculation proof may be incomplete |
| Governance reviewer | Approval of aggregate-only AI boundary and analytical language | Required before stakeholder demo | Copy or explanation output may require revisions |
| Product/operations stakeholders | Confirmation of simulated approval roles | Required before finalizing workflow semantics | Role-specific UI may remain prototype-level |

### Constraints

| Constraint | Type | Impact |
|------------|------|--------|
| React, TypeScript, Vite, Papa Parse, Recharts, Tailwind CSS, Vitest, and localStorage are fixed stack choices | technical | Implementation should optimize for speed and avoid technology churn |
| Daytona execution must use `npm install` and `npm run dev -- --host 0.0.0.0 --port 5173` | technical | Setup and verification must target the demo environment |
| Only aggregate calculated pattern metrics may be sent to RocketRide | regulatory | AI integration must exclude individual claim records |
| Do not infer fraud, causation, liability, claim eligibility, medical necessity, treatment, benefit entitlement, or individual claim outcomes | business | Product language and suggested actions must stay within operations analysis boundaries |
| Historical-change analysis is deferrable if time runs short | resource | MVP planning should protect core workflow before advanced trend analysis |
| Use a lightweight component library only if it does not slow setup | resource | UI implementation should prefer fast Tailwind-based components unless a library accelerates delivery |
| Internal demo governance only; do not claim formal compliance alignment | regulatory | The PRD should avoid asserting SOC 2, HIPAA, legal, or formal regulatory certification |

---

## Scope, NFRs, and Open Questions

### In Scope

- Cross-cutting analytical and governance guardrails applied to all features from the beginning.
- Daytona-compatible React/Vite project setup and successful execution.
- CSV upload, header normalization, required-field validation, row-level validation errors, and graceful optional-column handling.
- Deterministic claim-concentration analysis using distinct `Claim Identifier` counts by `Industry Code Description`.
- Dashboard visualization of aggregate evidence, including at least one traceable claims pattern.
- Human-reviewed suggested investigation action creation.
- Persistent prototype action tracker using localStorage.
- Injury-concentration analysis when optional WCIO enrichment columns are present.
- RocketRide grounded explanation using aggregate metrics only, with deterministic fallback when unavailable.

### Out of Scope

- Fraud detection, SIU workflows, suspicious-claim scoring, or suspected individual claim investigation.
- Accept/deny recommendations for claims or any recommendation about eligibility, liability, medical necessity, treatment, benefit entitlement, or individual claim outcomes.
- Exposure-adjusted risk-rate analysis.
- Sending individual claim records to RocketRide or any AI service.
- Production-grade authentication, authorization, workflow database, audit retention, or enterprise records management.
- Formal compliance certification or claims of regulatory alignment beyond internal demo governance.

### Future Consideration

- Historical-change analysis can be deferred if time runs short and expanded after MVP.
- Production backend persistence and auditable approval workflow.
- Formal role-based access control and identity integration.
- Configurable CSV column mapping for broader workers’ compensation datasets.
- Expanded filtering by year, county, claim status, claim type, or additional aggregate dimensions.
- Exportable action reports and governance review summaries.
- Live RocketRide integration after endpoint, authentication, request schema, and response schema are confirmed.

### Non-Functional Requirements

- **Performance:** The app must process at least **25,000 records**. The complete CSV-to-action workflow must complete in under **3 minutes** in the demo. Charts must render aggregated data rather than raw claim-level records.
- **Security:** Individual claim records must not be transmitted to RocketRide or any AI service. [ASSUMPTION] For the hackathon prototype, role behavior may be simulated unless stakeholders require real authentication.
- **Authorization:** Suggested actions require human review before activation. [ASSUMPTION] Exact permissions for create, approve, reject, update, and close actions will be simulated until confirmed.
- **Data Protection:** Prototype persistence must store action tracker information locally and should not represent production-grade audit storage.
- **Accessibility:** Dashboard and forms should target WCAG **2.1 AA** conventions, including keyboard-accessible controls, readable labels, and non-color-only status indicators. [ASSUMPTION] Formal accessibility certification is not required for the one-day demo.
- **Scalability:** The MVP target is browser-side handling of **25,000** records; larger production-scale datasets should be evaluated for backend processing in a future phase.
- **Reliability:** The product must continue operating in **100%** of simulated RocketRide failures by using deterministic summaries and an AI-unavailable label.
- **Testing:** Vitest should cover required-header validation, distinct-claim counting, optional-column degradation, RocketRide fallback, and action persistence.
- **Compliance/Governance:** Internal demo governance applies. The product must enforce aggregate-only AI use and avoid formal compliance claims.

### Open Questions

| Question | Who Needs to Answer | Why It Matters |
|----------|---------------------|----------------|
| What are the RocketRide endpoint URL, authentication method, request schema, and response schema? | RocketRide provider/team | Required for live AI integration beyond the scaffolded adapter |
| Can role-based permissions be simulated for the hackathon demo, or are real user roles required? | Hackathon sponsor and governance reviewer | Determines whether authentication/authorization is in MVP scope |
| What representative CSV fixture will be used for final validation and demo rehearsal? | Claims operations sponsor | Ensures calculations and row-level errors are verified against realistic data |
| Should historical-change analysis remain deferred if delivery risk emerges on demo day? | Product sponsor | Confirms tradeoff between advanced analysis and complete core workflow |
| What exact review language should appear in the AI limitation statement? | Data Governance Reviewer | Ensures summaries meet internal governance expectations |
| Should action tracker records support editing after approval during the prototype? | Claims Operations Manager | Affects workflow state transitions and acceptance tests |

---

## Rollout Plan

1. **Phase 1 — MVP Build and Demo Readiness**
   - **Timeline:** 2026-08-14, working-day build window.
   - **Description:** Build the minimum complete product path for the one-day enterprise AI hackathon demo, protecting the core workflow before advanced analysis.
   - **Key milestones and deliverables:** Daytona project setup; CSV upload and validation; deterministic claim-concentration analysis; dashboard evidence; RocketRide adapter with deterministic fallback; human-reviewed action creation; localStorage action tracker; Vitest coverage for core calculations and fallback behavior.
   - **Dependencies:** Daytona environment, representative CSV fixture, RocketRide details if available, governance review of aggregate-only AI boundary.
   - **Success gates:** App runs with `npm install` and `npm run dev -- --host 0.0.0.0 --port 5173`; processes **25,000** records; displays **1** traceable claims pattern; completes workflow in under **3 minutes**; sends **0** claim-level records to AI; continues in **100%** of simulated RocketRide failures.
   - **Owner/responsible team:** Engineering Delivery Team with Product Lead and Data Governance Reviewer.

2. **Phase 2 — Demo Rehearsal and Governance Review**
   - **Timeline:** 2026-08-14, immediately after MVP build.
   - **Description:** Rehearse the stakeholder demo, verify analytical wording, validate missing-column and AI-failure scenarios, and confirm action persistence after refresh.
   - **Key milestones and deliverables:** Demo script; validation checklist; AI payload review; content review for prohibited language; action tracker refresh test; fallback-mode rehearsal.
   - **Dependencies:** MVP build complete and representative CSV available.
   - **Success gates:** **100%** required-header test cases behave correctly; **100%** optional-column missing scenarios degrade gracefully; **0** unsupported fraud, causation, liability, eligibility, or claim decision statements appear in reviewed screens.
   - **Owner/responsible team:** Product Lead, Claims Operations Manager, and Data Governance Reviewer.

3. **Phase 3 — Hackathon Showcase**
   - **Timeline:** 2026-08-14, final demo slot.
   - **Description:** Present the complete claims-operations pattern intelligence story to sponsors and stakeholders, emphasizing deterministic source-of-truth metrics, governed AI explanation, and human-approved follow-up.
   - **Key milestones and deliverables:** Live walkthrough; dashboard pattern; RocketRide or deterministic explanation; approved action; persistent tracker refresh demonstration; stakeholder feedback notes.
   - **Dependencies:** Phase 2 success gates met.
   - **Success gates:** Stakeholders observe the full workflow end-to-end; action remains after page refresh; AI-unavailable path can be demonstrated on request; governance reviewer confirms aggregate-only boundary.
   - **Owner/responsible team:** Product Lead and demo presenter.

4. **Phase 4 — Post-Demo Beta Hardening**
   - **Timeline:** 2026-08-15 to 2026-08-28 [ASSUMPTION].
   - **Description:** Incorporate feedback, complete or harden historical-change analysis, refine role workflow semantics, and prepare a beta-quality prototype for additional internal users.
   - **Key milestones and deliverables:** Confirm RocketRide contract; refine action permissions; add historical-change analysis if deferred; expand test fixtures; improve accessibility and empty-state guidance.
   - **Dependencies:** Stakeholder feedback, RocketRide integration details, decision on simulated vs real roles.
   - **Success gates:** **5** internal users complete guided beta scenarios; **90%** of P0 acceptance criteria remain passing after revisions; no claim-level AI transmission detected in review.
   - **Owner/responsible team:** Product Lead, Engineering Delivery Team, Governance Reviewer.

5. **Phase 5 — Internal General Availability Planning**
   - **Timeline:** 2026-08-31 to 2026-09-25 [ASSUMPTION].
   - **Description:** Define what is required to move beyond hackathon prototype into an internal product, including production persistence, identity, auditability, and governance sign-off.
   - **Key milestones and deliverables:** Production architecture decision; backend persistence plan; role-based access plan; audit requirements; formal data and AI governance review plan.
   - **Dependencies:** Executive sponsorship and decision to fund post-hackathon productization.
   - **Success gates:** Approved productization roadmap; named system owners; agreed governance requirements; production persistence approach selected.
   - **Owner/responsible team:** Product Sponsor, Engineering Lead, Governance/Compliance Sponsor.

```mermaid
gantt
  title XRose Claims Pattern Intelligence Rollout
  dateFormat  YYYY-MM-DD
  section Hackathon
  MVP Build and Demo Readiness :milestone, mvp, 2026-08-14, 1d
  Demo Rehearsal and Governance Review :milestone, review, 2026-08-14, 1d
  Hackathon Showcase :milestone, demo, 2026-08-14, 1d
  section Post-Demo
  Beta Hardening :beta, 2026-08-15, 14d
  Internal GA Planning :ga, 2026-08-31, 26d
```