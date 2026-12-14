# Screen Plan: Underwriting Reviews

## Assignment
- Action: Modify
- Target file: `/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-final/scrUnderwritingReviews.pa.yaml`
- YAML key: `scrUnderwritingReviews`
- Control name prefix: `Uwr`

## Current State
Preserve `conUwrRoot`, header and nav. Fill the main region with selected-submission underwriting reviews.

## Change and Preservation Contract
- Filter `Underwriting Reviews` by `new_Submission.new_submissionsid = varIUMSSelectedSubmissionId`.
- Add list/detail/create/edit/delete/cancel with exact choice values.
- Stable ID is `new_underwritingreviewsid`; live/unbounded subset.

## Required Record Fields

| Field key | Record surface | Required field | Source field | Bound control | Exact formula | Placement |
| --- | --- | --- | --- | --- | --- | --- |
| UWR-IDENTITY | row/detail | name/reference/type/status | named String/OptionSet fields | local role | direct/.Value | identity/status |
| UWR-RECOMMENDATION | row/detail | recommendation | `new_recommendation` | local | `.Value` | decision |
| UWR-RISK | detail | risk ratings/summary | named risk fields | local | `.Value`/direct | risk |

## Required Actions

| Action | Preconditions | Entry point | Source/ID | Transition/postcondition | Write set | Receipt | Observer |
| --- | --- | --- | --- | --- | --- | --- | --- |
| UWR-CREATE | selected submission | New | `Underwriting Reviews` | create review | name/ref/type/status/date/recommendation/risk ratings/summary/comments/decline/amounts/deductible/premium/underwriter/submission | status/recommendation/underwriter | filtered gallery |
| UWR-EDIT | selected row | Edit | stable Guid | same-ID update | changed fields only | changed fields | same-ID detail |
| UWR-DELETE | selected row + confirm | Delete | stable Guid | remove/cancel unchanged | delete only | receipt/clear | gallery |
| UWR-CANCEL | unsaved form | Cancel | existing/returned Guid | discard | no write | no false success | canonical row |

## Functional Test Scenarios
- FT-UWR-CRUD: create/edit/delete.
- FT-UWR-CHOICES: exact finite review/recommendation/risk/status choices.

## Relevant Data Source Schemas
`Underwriting Reviews`: stable Guid, exact Review Status, Review Type, Recommendation, Financial/Fire/Flood/Structural/Overall risk, and Currency/Date/Underwriter/Submission fields.

## Control Decisions
- `describe_control("Gallery")`, `describe_control("Form")`, `describe_control("ModernButton")`, `describe_control("ModernCombobox")`, `describe_control("ModernDatePicker")`, `describe_control("ModernNumberInput")`, `describe_control("ModernTextInput")`.
