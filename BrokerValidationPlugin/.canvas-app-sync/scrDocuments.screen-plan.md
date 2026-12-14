# Screen Plan: Documents

## Assignment
- Action: Modify
- Target file: `/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-final/scrDocuments.pa.yaml`
- YAML key: `scrDocuments`
- Control name prefix: `Doc`

## Current State
Preserve `conDocRoot`, header and nav. Fill the main region with selected-submission documents.

## Change and Preservation Contract
- Filter `Submission Documents` by `new_Submission.new_submissionsid = varIUMSSelectedSubmissionId`.
- Support metadata/review CRUD on existing records; no Brokers/other business CRUD.
- Upload/download only with native support. `new_documentfile` is a record with `FileName` and `Value`.
- Stable ID is `new_submissiondocumentsid`; source live/unbounded.

## Required Record Fields

| Field key | Record surface | Required field | Source field | Bound control | Exact formula | Placement |
| --- | --- | --- | --- | --- | --- | --- |
| DOC-IDENTITY | row/detail | name/reference/type/status | named String/OptionSet fields | local role | direct/.Value | identity |
| DOC-MANDATORY | row/detail | mandatory | `new_ismandatory` | local | `.Value` | metadata |
| DOC-REVIEW | detail | comments/review date/reviewer | `new_reviewcomments/new_reviewdate/new_ReviewedBy` | local | direct/lookup | review |
| DOC-FILE | detail | file name/link | `new_documentfile.FileName/Value` | download/attachment role | existing hyperlink only | file |

## Required Actions

| Action | Preconditions | Entry point | Source/ID | Transition/postcondition | Write set | Receipt | Observer |
| --- | --- | --- | --- | --- | --- | --- | --- |
| DOC-EDIT | selected document | Edit | stable Guid | update metadata same ID | name/reference/type/status/mandatory/description/received/expiry/submission/reviewer | status/type/mandatory | same-ID row |
| DOC-REVIEW | selected document | Review | stable Guid | update review fields same ID | status/comments/review date/reviewer | status/comments/reviewer/date | same-ID row |
| DOC-FILE | existing Value or successful attachment | Download/Attach | `new_documentfile` | Launch existing hyperlink; upload only if native write succeeds | file field only on successful upload | filename/link or existing value | source-bound file |

## Functional Test Scenarios
- FT-DOC-METADATA: same-ID update.
- FT-DOC-REVIEW: same-ID review update.
- FT-DOC-FILE: existing hyperlink download; blank hyperlink unavailable; native upload success/failure remains truthful.

## Relevant Data Source Schemas
`Submission Documents`: stable Guid and exact document status/type/mandatory choices. `new_documentfile` has `FileName` String and `Value` Hyperlink. `new_ReviewedBy` is Underwriters lookup.

## Control Decisions
- `describe_control("Gallery")`, `describe_control("Form")`, `describe_control("ModernAttachments")`, `describe_control("ModernButton")`, `describe_control("ModernCombobox")`, `describe_control("ModernDatePicker")`, `describe_control("ModernTextInput")`.
