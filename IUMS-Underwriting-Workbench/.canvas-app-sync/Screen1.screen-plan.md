# Screen Plan: Dashboard

## Assignment

- Action: Modify
- Target file: `/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-final/Screen1.pa.yaml`
- YAML key: `Screen1`
- Control name prefix: `Dsh`

## Current State

- `Screen1` already contains the sole `conDshRoot` responsive shell, header/sidebar and exact existing navigation.
- `conDshMain` is the preserved Dashboard content container and is currently blank.
- `Screen1.OnVisible` sets `varIUMSActiveDestination="Dashboard"` and `varIUMSNavOpen=false`.
- Existing sources and nav state are untouched.

## Change and Preservation Contract

- Add live Dashboard content only inside `conDshMain`.
- Preserve `conDshRoot`, header, sidebar, all existing nav controls/handlers, IUMS branding, search and notification/profile area.
- Preserve `Screen1` key and existing `PowerAppsTheme`.
- No App, editor-state or other screen YAML changes.
- No writes, mock records, details navigation or CRUD.
- Preserve the exact status strings: `Draft`, `Under Review`, `Information Required`, `Quoted`, `Bound`.

## Changes

1. On Dashboard visible, set loading/error state and refresh both bounded recent collections. Preserve the existing nav initialization in `OnVisible`.
2. Add a 44px Refresh `ModernButton` visible in the Dashboard content.
3. Add live KPI values for total submissions and all five requested statuses.
4. Add a status overview with the same five live counts.
5. Add recent submissions and recent activities vertical galleries from live/refreshed Dataverse collections.
6. Add loading, error and successful-empty surfaces that never overlap stale success content.

## Layout and Visual Impact

- Applied policies: `NestedVisibleChildren`, `ScrollableRoot`, `HorizontalReflow`, `TouchTarget44`, `GalleryRows`, `LongestLabelFit`, `ContrastPairs`.
- Breakpoint source: existing `conDshRoot`/`conDshMain` width and parent branches; no `App.Width` or nav-captured width state.
- KPI/status branch reflows or stacks; `Information Required` must not clip.
- The root remains scrollable and all galleries have bounded numeric heights, positive template heights and template padding.
- Keep existing header/sidebar fixed and outside the Dashboard content scroll.
- Text fit: full submission and activity names/statuses, with null-safe fallback text and wrapping only where necessary.
- Record presentation: canonical submission reference and name; status and received date; insured account, line of business, underwriter and premium when present.

## Required Record Fields

| Field key | Record surface | Required field | Source field | Bound control | Exact formula | Placement and visibility |
| --------- | -------------- | -------------- | ------------ | ------------- | ------------- | ------------------------ |
| DSH-SUB-REFERENCE | Recent submission row | Submission reference | `new_submissionreference` | New local text role | `Coalesce(ThisItem.new_submissionreference,"—")` | Identity line; visible |
| DSH-SUB-NAME | Recent submission row | Submission name | `new_submissionname` | New local text role | `Coalesce(ThisItem.new_submissionname,"—")` | Identity line; visible |
| DSH-SUB-INSURED | Recent submission row | Insured account | `new_InsuredAccount` | New local text role | `Coalesce(ThisItem.new_InsuredAccount,"—")` | Secondary detail; null safe |
| DSH-SUB-LINE | Recent submission row | Line of business | `new_lineofbusiness` | New local text role | `Coalesce(ThisItem.new_lineofbusiness.Value,"—")` | Secondary detail; null safe |
| DSH-SUB-STATUS | Recent submission row | Submission status | `new_submissionstatus` | New local text role | `Coalesce(ThisItem.new_submissionstatus.Value,"—")` | Status label; visible |
| DSH-SUB-UNDERWRITER | Recent submission row | Assigned underwriter | `new_AssignedUnderwriter` | New local text role | `Coalesce(ThisItem.new_AssignedUnderwriter,"—")` | Secondary detail; null safe |
| DSH-SUB-DATE | Recent submission row | Received date | `new_submissionreceiveddate` | New local text role | `Coalesce(Text(ThisItem.new_submissionreceiveddate, "mmm d, yyyy"),"—")` | Detail line; blank if null |
| DSH-SUB-PREMIUM | Recent submission row | Estimated annual premium | `new_estimatedannualpremium` | New local text role | `If(IsBlank(ThisItem.new_estimatedannualpremium),"—",Text(ThisItem.new_estimatedannualpremium,"$#,##0"))` | Detail line; blank/null remains blank, real zero remains zero |
| DSH-ACT-NAME | Recent activity row | Activity name | `new_activityname` | New local text role | `Coalesce(ThisItem.new_activityname,"—")` | Identity line; visible |
| DSH-ACT-TYPE | Recent activity row | Activity type | `new_activitytype` | New local text role | `Coalesce(ThisItem.new_activitytype.Value,"—")` | Secondary detail; null safe |
| DSH-ACT-STATUS | Recent activity row | Activity status | `new_activitystatus` | New local text role | `Coalesce(ThisItem.new_activitystatus.Value,"—")` | Status label; null safe |
| DSH-ACT-DATE | Recent activity row | Activity date | `new_activitydate` | New local text role | `Coalesce(Text(ThisItem.new_activitydate, "mmm d, yyyy"),"—")` | Detail line; null safe |
| DSH-ACT-SUBMISSION | Recent activity row | Related submission | `new_Submission` | New local text role | `Coalesce(ThisItem.new_Submission,"—")` | Secondary detail; null safe |

## Controls to Add

- `btnDshRefresh`: 44px minimum-height `ModernButton`, accessible label/tooltip “Refresh dashboard”.
- KPI text roles and status overview panel under `conDshMain`.
- `galDshRecentSubmissions`: Classic `Gallery` variant `Vertical`; `Selectable: =false`; no `OnSelect`.
- `galDshRecentActivities`: Classic `Gallery` variant `Vertical`; `Selectable: =false`; no `OnSelect`.
- `conDshLoading`, `conDshError`, `conDshRecentSubmissionsEmpty`, `conDshRecentActivitiesEmpty`: explicit grouped text surfaces.
- Supporting local GroupContainers using `Dsh` prefix.

## Controls to Remove

None.

## Properties to Update

- `Screen1.OnVisible`: preserve existing destination/menu assignments, then set loading/error and refresh both recent collections.
- `conDshMain`: populate Dashboard content; preserve its shell role and parent sizing.
- `galDshRecentSubmissions.Items`: `colDshRecentSubmissions`.
- `galDshRecentActivities.Items`: `colDshRecentActivities`.
- Gallery properties: `Selectable: =false`, numeric `Height`, positive `TemplateSize`, numeric `TemplatePadding`.

## State-Driven Surface Visibility

| Surface key | Surface control | State predicate | Visible and hidden states |
| ----------- | --------------- | --------------- | ------------------------- |
| DSH-LOADING | `conDshLoading` | `varDshLoading` | Visible during initial/refresh reads; hidden otherwise |
| DSH-ERROR | `conDshError` | `varDshError && !varDshLoading` | Visible after read failure; hidden while loading or successful |
| DSH-SUBMISSIONS-EMPTY | `conDshRecentSubmissionsEmpty` | `!varDshLoading && !varDshError && CountRows(colDshRecentSubmissions)=0` | Visible only for successful no-submission result |
| DSH-ACTIVITIES-EMPTY | `conDshRecentActivitiesEmpty` | `!varDshLoading && !varDshError && CountRows(colDshRecentActivities)=0` | Visible only for successful no-activity result |

## Required Actions

| Action | Preconditions | Entry point and event | Source and stable ID | Transition and postcondition | Mutation write set | Receipt proof set | Observer and evidence |
| ------ | -------------- | -------------------- | -------------------- | ---------------------------- | ------------------ | ----------------- | -------------------- |
| INITIAL-LOAD | Screen1 visible | Existing `Screen1.OnVisible` plus refresh contract | `Submissions.new_submissionsid`; `Submission Activities.new_submissionactivitiesid` | Set loading true/error false; refresh both bounded collections; set loading false and error according to read failures | N/A | N/A | Live KPIs/galleries and explicit state surfaces |
| REFRESH | Dashboard visible | `btnDshRefresh.OnSelect` | Same live sources and stable IDs | Set loading true/error false; refresh both collections; set loading false/error true if source errors | N/A | N/A | KPI/status/galleries re-observe live source |
| KPI-READ | Source accessible | Live text bindings | `Submissions` status choice field | Counts recompute; exact status values only | N/A | N/A | Six current count surfaces agree with source |
| NAV-PRESERVE | Existing nav item eligible | Existing nav OnSelect | Shared `varIUMSActiveDestination` | Existing canonical label then Navigate exact existing target | Shared state only | N/A | Existing screen/title/nav remains unchanged |

## Data Entry Label Contracts

None. Refresh is an action, not a form input.

## Mutation Lifecycle Evidence

No mutations; Feedback is N/A.

## Mutation Field Ledger

No mutations; N/A.

## Continuation Contracts

None.

## Functional Test Scenarios

| Scenario | Given | When | Then | Evidence surface | Boundary or negative case |
| -------- | ----- | ---- | ---- | --------------- | ---------------------- |
| FT-SHELL-PRESERVE | Existing shell | Screen renders | Header/sidebar remain unchanged | `conDshRoot` | Narrow width remains reachable |
| FT-NAV-PRESERVE | Dashboard active | Select existing nav item | Existing exact target/title opens | Existing nav | No submission row navigation |
| FT-TOTAL-KPI | Live Submissions has rows | Initial load renders | Total equals source count | Total KPI | Empty source shows 0 |
| FT-STATUS-KPIS | Live statuses include requested values | Initial load renders | Five exact choice counts render | KPI/status panels | Null/unknown excluded from named counts |
| FT-STATUS-OVERVIEW | KPI/source live | Dashboard renders | Overview and cards agree | Status panel/KPIs | No stale total or mock labels |
| FT-RECENT-SUBMISSIONS | More than 10 submissions | Initial load/refresh completes | At most 10 newest rows appear descending | Recent submissions Gallery | Fewer than 10 shows available rows |
| FT-RECENT-EMPTY | Zero submissions collection result | Initial load/refresh completes | Submission empty surface appears | Empty surface | Loading/error hidden |
| FT-RECENT-ACTIVITIES | More than 10 activities | Initial load/refresh completes | At most 10 newest rows appear descending | Activities Gallery | Fewer than 10 shows available rows |
| FT-ACTIVITIES-EMPTY | Zero activities collection result | Initial load/refresh completes | Activity empty surface appears | Empty surface | Loading/error hidden |
| FT-LOADING | Refresh/read begins | OnVisible or Refresh | Loading surface appears | Loading surface | Galleries stay suppressed until result |
| FT-REFRESH | Dashboard loaded | Select Refresh | New live source snapshots and counts render | Refresh/KPI/galleries | Failure goes to error state |
| FT-ERROR | Dataverse read fails | Initial load/refresh completes | Error surface only; no false empty/mock result | Error surface | Retry remains available |
| FT-PRESERVE-DATA | App contains live data | View/refresh Dashboard | No source write, CRUD or schema change | Dataverse/App | Submission rows are noninteractive |

## Imagery Assignments

None.

## Relevant Data Source Schemas

- `Submissions`: `new_submissionsid` Guid; `new_submissionreference` String; `new_submissionname` String; `new_InsuredAccount` DataEntity; `new_lineofbusiness` OptionSetValue; `new_submissionstatus` OptionSetValue; `new_AssignedUnderwriter` DataEntity; `new_submissionreceiveddate` DateTime; `new_estimatedannualpremium` Currency.
- `Submission Activities`: `new_submissionactivitiesid` Guid; `new_activityname` String; `new_activitytype` OptionSetValue; `new_activitystatus` OptionSetValue; `new_activitydate` DateTime; `new_Submission` DataEntity.

## Relevant API Details

None.

## Required Variants

- `GroupContainer`: `AutoLayout`
- `Gallery`: `Vertical`
- `ModernButton`: no Variant
- `ModernText`: no Variant
- `ModernIcon`: no Variant

## Control Decisions

- `describe_control("GroupContainer")`: use `Variant: AutoLayout` for `conDshMain` descendants and state panels.
- `describe_control("Gallery")`: use required `Variant: Vertical`, not a Modern control migration. Preserve classic Gallery behavior and set positive template size/padding.
- `describe_control("ModernButton")`: use for `btnDshRefresh`; preserve existing nav `ModernButton` controls and creation keywords.
- `describe_control("ModernText")`: use for KPI values, status labels and loading/error/empty text roles.
- `describe_control("ModernIcon")`: use only if a refresh icon affordance is added alongside or instead of the refresh text button; existing shell ModernIcons remain unchanged.
