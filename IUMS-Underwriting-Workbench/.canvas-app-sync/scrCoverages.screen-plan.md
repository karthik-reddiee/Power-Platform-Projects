# Screen Plan: Coverages

## Assignment
- Action: Modify
- Target file: `/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-final/scrCoverages.pa.yaml`
- YAML key: `scrCoverages`
- Control name prefix: `Cov`

## Current State
Preserve `conCovRoot`, header and nav. Fill existing main region with selected-submission coverages.

## Change and Preservation Contract
- Filter `Submission Coverages` by `new_Submission.new_submissionsid = varIUMSSelectedSubmissionId`.
- Add list/detail/create/edit/delete/cancel.
- Stable ID is `new_submissioncoveragesid`; live/unbounded subset.

## Required Record Fields

| Field key | Record surface | Required field | Source field | Bound control | Exact formula | Placement |
| --- | --- | --- | --- | --- | --- | --- |
| COV-IDENTITY | row/detail | Name/status | `new_submissioncoveragename/new_coveragestatus` | local role | direct/.Value | identity/status |
| COV-AMOUNTS | detail | requested/quoted amount/deductible/premium | named Currency fields | local | typed currency | commercial |
| COV-DATES | detail | effective/expiry | date fields | local | typed date | lifecycle |

## Required Actions

| Action | Preconditions | Entry point | Source/ID | Transition/postcondition | Write set | Receipt | Observer |
| --- | --- | --- | --- | --- | --- | --- | --- |
| COV-CREATE | selected submission | New | `Submission Coverages` | create with submission lookup | name/status/requested/quoted amounts/deductible/premium/dates/notes/approved/Coverage lookup | same-ID identity/status | filtered gallery |
| COV-EDIT | selected row | Edit | stable Guid | same-ID update | changed fields only | changed fields | same-ID row |
| COV-DELETE | selected row + confirm | Delete | stable Guid | remove; cancel unchanged | delete only | receipt/clear | gallery |
| COV-CANCEL | unsaved form | Cancel | existing/returned Guid | discard | no write | no false success | canonical row |

## Functional Test Scenarios
- FT-COV-CRUD: create/edit/delete for selected submission.
- FT-COV-DELETE-CANCEL: cancel leaves row unchanged.

## Relevant Data Source Schemas
`Submission Coverages`: stable `new_submissioncoveragesid`; exact status choices Requested, Under Review, Quoted, Approved, Declined, Withdrawn; approved Yes/No; `new_Coverage` lookup, `new_Submission` lookup, typed currency/date/notes fields.

## Control Decisions
- `describe_control("Gallery")`, `describe_control("Form")`, `describe_control("ModernButton")`, `describe_control("ModernCombobox")`, `describe_control("ModernNumberInput")`, `describe_control("ModernDatePicker")`.
