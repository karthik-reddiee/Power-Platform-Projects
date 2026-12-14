# Canvas App Original Request Contract

Contract version: 2
Target device: Responsive

## Original Request

Create a Phase 2 Home Dashboard in the existing IUMS app. Modify only `Screen1`; preserve the sidebar, header and navigation. Add live Dataverse KPIs for total submissions and statuses: `Draft`, `Under Review`, `Information Required`, `Quoted`, and `Bound`, using `Submissions` and the actual choice values. Add a recent submissions gallery and status overview. Add a recent activities gallery from `Submission Activities`. Add loading, empty, error and refresh behavior. Use no mock data, no CRUD and no navigation beyond the existing sidebar. A details screen does not exist, so submission clicks must not navigate.

Use delegable formulas: `CountRows(Filter(Submissions, new_submissionstatus.Value="..."))` and `FirstN(SortByColumns(...),10)`. Handle nulls with `Coalesce`/`Blank`.

Read current schemas already identified:
- Submissions: `new_submissionreference`, `new_submissionname`, `new_InsuredAccount`, `new_lineofbusiness`, `new_submissionstatus`, `new_AssignedUnderwriter`, `new_submissionreceiveddate`, `new_estimatedannualpremium`.
- Activities: `new_activityname`, `new_activitytype`, `new_activitystatus`, `new_activitydate`, `new_Submission`.

## Change and Preservation Contract

- Requested delta: replace the blank content region of existing `Screen1` with a live Dashboard. Preserve the IUMS shell and add live submission metrics, status breakdown, recent submissions and recent activities.
- Allowed changes: modify only `/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-final/Screen1.pa.yaml` in the app YAML set. Planning artifacts may be written only under `/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-sync`.
- Preserve: `Screen1` key, `conDshRoot` sole responsive root, header, sidebar, IUMS branding, search, notification/profile area, `varIUMSActiveDestination`, `varIUMSNavOpen`, exact destination set/order and existing nav `OnSelect` handlers. Preserve layout and controls outside `conDshMain`.
- Affected dependencies: `Submissions` is read directly for live KPI/status totals and bounded to 10 recent rows. `Submission Activities` is read for the bounded 10-row recent activity gallery. Existing sidebar navigation consumes shared active-destination state only.
- Assumptions: status choice values are exact: `Draft`, `Under Review`, `Information Required`, `Quoted`, and `Bound`. KPI and status totals are live/unbounded; recent-submission and recent-activity lists are capped at 10. Refresh and initial load invalidate bounded collections. Null display values use `Coalesce` or blank text. No CRUD, no details navigation and no mock fallback.
- Evidence: baseline `Screen1` shell exists and `conDshMain` is the preserved content container. Schema tools verified `Submissions.new_submissionsid` as Guid, and both Dataverse sources are delegatable and writable. Existing Dashboard shell is otherwise unchanged.

## Capability Inventory

| Requirement key | Original request clause | Capability family | Required outcome / scope | Required action(s) | Observer(s) | Scenario(s) |
| --------------- | ----------------------- | ----------------- | ------------------------ | ------------------ | ----------- | ----------- |
| PH1-SHELL-PRESERVE | Preserve sidebar/header/navigation | App shell and navigation | Existing shell and exact nav destinations remain unchanged | NAV-PRESERVE | Active title and active nav state | FT-SHELL-PRESERVE, FT-NAV-PRESERVE |
| PH2-TOTAL-KPI | Live total submissions KPI | Analytics and visualization | Count current `Submissions` | KPI-READ | Total KPI value | FT-TOTAL-KPI, FT-EMPTY |
| PH2-STATUS-KPIS | Five live status KPIs | Analytics and visualization | Count exact current status choice values | KPI-READ | Six-dashboard status values including total | FT-STATUS-KPIS, FT-EMPTY |
| PH2-STATUS-OVERVIEW | Status overview | Analytics and visualization | Show Draft, Under Review, Information Required, Quoted and Bound counts together | KPI-READ | Status overview panel | FT-STATUS-OVERVIEW, FT-EMPTY |
| PH2-RECENT-SUBMISSIONS | Recent submissions gallery | Data exploration | Show at most 10 live submissions sorted by `new_submissionreceiveddate` descending | INITIAL-LOAD, REFRESH | Recent submissions gallery | FT-RECENT-SUBMISSIONS, FT-RECENT-EMPTY, FT-REFRESH |
| PH2-RECENT-ACTIVITIES | Recent activities gallery | Data exploration | Show at most 10 live activities sorted by `new_activitydate` descending | INITIAL-LOAD, REFRESH | Recent activities gallery | FT-RECENT-ACTIVITIES, FT-ACTIVITIES-EMPTY, FT-REFRESH |
| PH2-LOADING | Loading behavior | App shell and navigation | Loading surface is visible during initial/refresh reads | INITIAL-LOAD, REFRESH | Loading surface | FT-LOADING, FT-REFRESH |
| PH2-ERROR | Error behavior | Security, persistence, and resilience | Read failure prevents false success and exposes an error surface | INITIAL-LOAD, REFRESH | Error surface | FT-ERROR |
| PH2-NO-MOCK-CRUD-NAV | Real data only; no CRUD or details navigation | Security, persistence, and resilience | No mock rows, writes or submission-row navigation | N/A | Source-bound surfaces | FT-PRESERVE-DATA |
