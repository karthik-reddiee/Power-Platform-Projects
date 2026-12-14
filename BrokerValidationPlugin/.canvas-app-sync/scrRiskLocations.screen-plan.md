# Screen Plan: Risk Locations

## Assignment
- Action: Modify
- Target file: `/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-final/scrRiskLocations.pa.yaml`
- YAML key: `scrRiskLocations`
- Control name prefix: `Rlo`

## Current State
Preserve `conRloRoot`, header and nav. Fill existing main region with selected-submission risk locations.

## Change and Preservation Contract
- Filter `Risk Locations` by `new_Submission.new_submissionsid = varIUMSSelectedSubmissionId`.
- Add list/detail/create/edit/delete/cancel; no unrelated location or submission CRUD.
- Preserve shell/navigation and stable Guid `new_risklocationsid`.
- Live/unbounded per-submission subset; no mock or fixed maximum.

## Required Record Fields

| Field key | Record surface | Required field | Source field | Bound control | Exact formula | Placement |
| --- | --- | --- | --- | --- | --- | --- |
| RLO-IDENTITY | row/detail | Name/reference/type | `new_locationname/new_locationreference/new_locationtype` | local role | direct | identity |
| RLO-RISK | row/detail | Risk rating | `new_locationriskrating` OptionSet | local | `.Value` | status |
| RLO-ADDRESS | detail | Address | address/city/state/postal/country fields | local | direct | details |

## Controls to Add
Gallery, detail/form, New/Edit/Delete/Cancel/Save ModernButtons, loading/empty/error surfaces.

## Required Actions

| Action | Preconditions | Entry point | Source/ID | Transition/postcondition | Write set | Receipt | Observer |
| --- | --- | --- | --- | --- | --- | --- | --- |
| RLO-CREATE | selected submission | New | `Risk Locations` | create with submission lookup | name/ref/type/address/construction/exposures/risk/security/sprinkler/lat/long/status | same-ID identity/risk | filtered gallery |
| RLO-EDIT | selected row | Edit | `new_risklocationsid` | update same Guid | changed fields; preserve submission/ID | changed fields | same-ID row |
| RLO-DELETE | selected row; confirm | Delete | stable Guid | remove; Cancel leaves unchanged | delete only | receipt and clear selection | gallery |
| RLO-CANCEL | unsaved form/delete confirm | Cancel | existing/returned Guid | discard local state | no write | no false success | canonical row |

## Functional Test Scenarios
- FT-RLO-CRUD: same-submission create/edit/delete.
- FT-RLO-DELETE-CANCEL: delete cancellation and unsaved edit leave source unchanged.
- FT-DETAIL-NAV: only matching `new_Submission` rows.

## Relevant Data Source Schemas
`Risk Locations`: stable `new_risklocationsid`; all fields returned in the schema; exact finite values include location type, construction, earthquake/flood/location rating, fire/sprinkler/security Yes/No/ratings and active/inactive status. `new_Submission` is the selected-submission lookup.

## Control Decisions
- `describe_control("Gallery")`, `describe_control("Form")`, `describe_control("ModernButton")`, `describe_control("ModernCombobox")`, `describe_control("ModernTextInput")`, `describe_control("ModernNumberInput")`.
