# Screen Plan: Submissions

## Assignment
- Action: Modify
- Target file: `/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-final/scrSubmissions.pa.yaml`
- YAML key: `scrSubmissions`
- Control name prefix: `Sub`

## Current State
Preserve `conSubRoot`, header/title/search/navigation/profile and existing `OnVisible` active-destination handlers. Replace or fill only the existing main-region content.

## Change and Preservation Contract
- Preserve the shell and all existing navigation bindings.
- Add a live submissions gallery, search/status/LOB/type/risk/priority controls, sorting, refresh and loading/empty/error surfaces.
- No mock data, unrelated CRUD, or Broker/Brokerage/Insured Account business CRUD.
- `Submissions` is the canonical live source; stable identity is `new_submissionsid`.
- Source class is live/unbounded; no maximum or seed is allowed.

## Changes
1. Read live `Submissions` on entry and refresh.
2. Search and finite filter/sort controls re-observe the canonical source; sorting supports received date/status/LOB/type/risk/priority and ascending/descending.
3. Each eligible row opens `scrSubmissionDetails` with the exact selected Guid.
4. Loading, read-error and successful-empty states are mutually truthful.

## Layout and Visual Impact
- Applied policies: `ResponsiveRoot`, `NestedVisibleChildren`, `ScrollableRoot`, `HorizontalReflow`, `TouchTarget44`, `GalleryRows`, `LongestLabelFit`, `ContrastPairs`.
- Preserve the existing header/search; reflow filters and gallery in the existing root.
- Keep row reference/name/status/LOB/type/risk/date/priority reachable on phone; no nested scroll owner.

## Required Record Fields

| Field key | Record surface | Required field | Source field | Bound control | Exact formula | Placement |
| --- | --- | --- | --- | --- | --- | --- |
| SUB-REFERENCE | row | Submission reference | `new_submissionreference` String | new local row role | bind directly with blank presentation | identity |
| SUB-NAME | row | Submission name | `new_submissionname` String | new local row role | bind directly with blank presentation | identity |
| SUB-STATUS | row | Submission status | `new_submissionstatus` OptionSet | new local row role | `.Value` | visible status |
| SUB-LOB | row | LOB | `new_lineofbusiness` OptionSet | new local row role | `.Value` | filterable metadata |
| SUB-TYPE | row | Submission type | `new_submissiontype` OptionSet | new local row role | `.Value` | metadata |
| SUB-RISK | row | Risk rating | `new_riskrating` OptionSet | new local row role | `.Value` | metadata |
| SUB-PRIORITY | row | Priority | `new_underwritingpriority` OptionSet | new local row role | `.Value` | metadata |

## Controls to Add
- Search TextInput, finite filter Dropdown/Combobox controls, sort/direction controls, Refresh ModernButton, Gallery, loading/error/empty surfaces and Details action.
- Use current supported controls; do not replace existing shell controls.

## Controls to Remove
None.

## Properties to Update
- Preserve existing header/title/search/nav properties outside the approved main-region delta.
- Update/add only main-region/builder-local properties; exact local geometry is builder-owned.

## State-Driven Surface Visibility

| Surface key | Surface control | State predicate | Visible/hidden |
| --- | --- | --- | --- |
| SUB-LOADING | local role | `varSubLoading` | visible loading; hidden otherwise |
| SUB-ERROR | local role | `varSubError && !varSubLoading` | visible failure; hidden loading/success |

## Required Actions

| Action | Preconditions | Entry point/event | Source/ID | Transition/postcondition | Write set | Receipt | Observer |
| --- | --- | --- | --- | --- | --- | --- | --- |
| SUB-REFRESH | screen loaded | Refresh OnSelect | `Submissions` | re-read and reapply controls | N/A | N/A | gallery/states |
| SUB-SEARCH | screen loaded | search/filter OnChange | `Submissions` | live filtering; 0 rows empty | N/A | N/A | gallery/count |
| SUB-SORT | screen loaded | sort controls | fields named in plan | exact live sort | N/A | N/A | gallery order |
| SUB-OPEN | eligible row | Details OnSelect | `new_submissionsid` Guid | set shared selected Guid and Navigate `scrSubmissionDetails` | shared state only | N/A | same-ID details |

## Data Entry Label Contracts

| Required input | Persistent label | Region |
| --- | --- | --- |
| Search | `Search Submissions` | filter toolbar |
| Status | `Submission Status` | filter toolbar |
| LOB | `Line of Business` | filter toolbar |
| Type | `Submission Type` | filter toolbar |
| Risk | `Risk Rating` | filter toolbar |
| Priority | `Underwriting Priority` | filter toolbar |

## Functional Test Scenarios
- FT-SUB-LIST: live data renders with loading/empty/error outcomes.
- FT-SUB-SEARCH: query/filter narrows canonical source.
- FT-SUB-SORT: exact ascending/descending order.
- FT-SUB-EMPTY: successful zero rows shows only empty.
- FT-SUB-ERROR: read failure shows only error.

## Imagery Assignments
None.

## Relevant Data Source Schemas
`Submissions`: `new_submissionsid` Guid; `new_submissionreference`, `new_submissionname` String; `new_submissionstatus`, `new_lineofbusiness`, `new_submissiontype`, `new_riskrating`, `new_underwritingpriority` OptionSets; `new_submissionreceiveddate` DateTime. Status choice values are exact per the schema.

## Relevant API Details
None. Native Dataverse reads only.

## Required Variants
- Existing `GroupContainer`: preserve `AutoLayout`.
- New `ModernButton`, `ModernTextInput`, `ModernCombobox`, `Gallery` and `ModernText` use returned metadata; no variant upgrades to existing controls.

## Control Decisions
- `describe_control("Gallery")`: target new Submissions Gallery and row actions; preserve existing family only where already present.
- `describe_control("ModernTextInput")`: search.
- `describe_control("ModernCombobox")`: finite filters/sort options.
- `describe_control("ModernButton")`: refresh/details.
- `describe_control("GroupContainer")`: retain sole root and existing header.
