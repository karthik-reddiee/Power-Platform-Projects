# Screen Plan: AI Risk Assessments

## Assignment
- Action: Modify
- Target file: `/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-final/scrAIRiskAssessments.pa.yaml`
- YAML key: `scrAIRiskAssessments`
- Control name prefix: `Air`

## Current State
Preserve `conAirRoot`, header and nav. Fill the main region with existing AI records.

## Change and Preservation Contract
- Filter `AI Risk Assessments` by `new_Submission.new_submissionsid = varIUMSSelectedSubmissionId`.
- Read/display only; no create/edit/delete/prompt/flow/connector invocation.
- Stable ID is `new_airiskassessmentsid`; live/unbounded subset.

## Required Record Fields

| Field key | Record surface | Required field | Source field | Bound control | Exact formula | Placement |
| --- | --- | --- | --- | --- | --- | --- |
| AI-IDENTITY | row/detail | name/date/classification/status | named fields | local role | direct/.Value | identity |
| AI-SUMMARY | detail | assessment summary/risk factors/missing information/questions/recommendations | named String fields | local | direct | analysis |

## Required Actions

| Action | Preconditions | Entry point | Source/ID | Transition/postcondition | Write set | Receipt | Observer |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AI-READ | selected submission | entry/refresh | `AI Risk Assessments` stable Guid | filter by submission and display existing values | N/A | N/A | gallery/detail |

## Functional Test Scenarios
- FT-AI-DISPLAY: existing records and exact fields display.
- FT-AI-NO-INVOKE: no nonexistent prompt/API call.

## Relevant Data Source Schemas
`AI Risk Assessments`: stable Guid; exact Review Status and Risk Classification choices; assessment date/name/summary/broker questions/missing information/risk factors/recommendations/submission fields.

## Control Decisions
- `describe_control("Gallery")`, `describe_control("ModernButton")`, `describe_control("ModernText")`.
