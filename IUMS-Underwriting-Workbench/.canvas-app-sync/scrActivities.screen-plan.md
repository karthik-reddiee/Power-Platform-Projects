# Screen Plan: Activities

## Assignment
- Action: Modify
- Target file: `/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-final/scrActivities.pa.yaml`
- YAML key: `scrActivities`
- Control name prefix: `Act`

## Current State
Preserve `conActRoot`, header and nav. Fill the main region with selected-submission activities.

## Change and Preservation Contract
- Filter `Submission Activities` by `new_Submission.new_submissionsid = varIUMSSelectedSubmissionId`.
- Add detail/create/edit/delete/cancel.
- Stable ID is `new_submissionactivitiesid`; live/unbounded subset.

## Required Record Fields

| Field key | Record surface | Required field | Source field | Bound control | Exact formula | Placement |
| --- | --- | --- | --- | --- | --- | --- |
| ACT-IDENTITY | row/detail | name/reference/subject | name/ref/subject Strings | local role | direct | identity |
| ACT-TYPE | row/detail | type/status/priority | named OptionSets | local | `.Value` | status |
| ACT-DATES | detail | activity/due/completed dates | named DateTime fields | local | typed date | lifecycle |

## Required Actions

| Action | Preconditions | Entry point | Source/ID | Transition/postcondition | Write set | Receipt | Observer |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ACT-CREATE | selected submission | New | `Submission Activities` | create for selected submission | name/ref/subject/type/status/priority/outcome/description/dates/follow-up/underwriter/broker/submission | name/type/status/date | filtered gallery |
| ACT-EDIT | selected row | Edit | stable Guid | same-ID update | changed fields only | changed fields | same-ID detail |
| ACT-DELETE | selected row + confirm | Delete | stable Guid | remove/cancel unchanged | delete only | receipt/clear | gallery |
| ACT-CANCEL | unsaved form | Cancel | existing/returned Guid | discard | no write | no false success | canonical row |

## Functional Test Scenarios
- FT-ACT-CRUD: create/edit/delete/cancel.
- FT-ACT-FILTER: unrelated submission rows excluded.

## Relevant Data Source Schemas
`Submission Activities`: stable Guid; exact Activity Type, Status (including existing `In Progeress` spelling), Priority and Follow-up choices; DateTime/String/Underwriter/Broker/Submission fields.

## Control Decisions
- `describe_control("Gallery")`, `describe_control("Form")`, `describe_control("ModernButton")`, `describe_control("ModernCombobox")`, `describe_control("ModernDatePicker")`, `describe_control("ModernTextInput")`.
