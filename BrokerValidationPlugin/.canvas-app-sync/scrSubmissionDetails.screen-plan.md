# Screen Plan: Submission Details

## Assignment
- Action: Create
- Target file: `/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-final/scrSubmissionDetails.pa.yaml`
- YAML key: `scrSubmissionDetails`
- Control name prefix: `Sdt`

## Specification

### Change and Preservation Contract
- Purpose: display the selected submission and support create/edit save/cancel plus navigation to all approved related sections.
- Layout: sole responsive `conSdtRoot` AutoLayout root, existing shell palette and navigation pattern, vertical root scroll, no nested scroll owner.
- Preserve shared navigation state and exact existing destination behavior.
- The canonical record is `LookUp(Submissions, new_submissionsid = varIUMSSelectedSubmissionId)`; no alternate cache or mock record.

- Applied policies: `ResponsiveRoot`, `NestedVisibleChildren`, `ScrollableRoot`, `HorizontalReflow`, `FieldGroups`, `TouchTarget44`, `LongestLabelFit`, `ContrastPairs`.
- Breakpoint: root width follows `Parent.Width`; stack fields and child actions below 640px.
- Visual hierarchy: page title, submission identity/status, field groups, child-navigation actions, save/cancel.
- Data binding: live `Submissions` with lookup sources Brokers, Brokerages, Insured Accounts and Underwriters.

## Required Record Fields

| Field key | Record surface | Required field | Source field | Bound control | Exact formula | Placement |
| --- | --- | --- | --- | --- | --- | --- |
| SUB-REFERENCE | detail | Reference | `new_submissionreference` String | local detail/form role | canonical record direct | identity |
| SUB-NAME | detail | Name | `new_submissionname` String | local detail/form role | canonical record direct | identity |
| SUB-STATUS | detail | Status | `new_submissionstatus` OptionSet | local | `.Value` | lifecycle |
| SUB-LOB | detail | LOB | `new_lineofbusiness` OptionSet | local | `.Value` | classification |
| SUB-TYPE | detail | Type | `new_submissiontype` OptionSet | local | `.Value` | classification |
| SUB-RISK | detail | Risk | `new_riskrating` OptionSet | local | `.Value` | risk |
| SUB-PRIORITY | detail | Priority | `new_underwritingpriority` OptionSet | local | `.Value` | risk |
| SUB-INSURED | detail | Insured | `new_InsuredAccount` lookup | local | lookup label | relationships |
| SUB-BROKER | detail | Broker | `new_Broker` lookup | local | lookup label | relationships |
| SUB-BROKERAGE | detail | Brokerage | `new_Brokerage` lookup | local | lookup label | relationships |
| SUB-UNDERWRITER | detail | Underwriter | `new_AssignedUnderwriter` lookup | local | lookup label | relationships |

## State-Driven Surface Visibility

| Surface key | Surface control | State predicate | Visible/hidden |
| --- | --- | --- | --- |
| SUB-FORM-MODE | local form | `varSubFormMode="New" || "Edit"` | form visible; detail hidden |
| SUB-DETAIL-MODE | local detail | `varSubFormMode="View"` | detail visible; form hidden |
| SUB-NO-SELECTION | local no-record surface | selected ID blank or no matching row | visible in missing state; hidden in valid detail |

## Required Actions

| Action | Preconditions | Entry point/event | Source/ID | Transition/postcondition | Write set | Receipt | Observer |
| --- | --- | --- | --- | --- | --- | --- | --- |
| SUB-CREATE | New action | New button OnSelect, then Save | `Submissions`; no Guid | set New, submit and capture returned Guid, open same-ID details | submission fields | name/reference/status/LOB | canonical source and details |
| SUB-EDIT | matching selected record | Edit OnSelect | existing Guid | prepopulate, submit same Guid, no ID change | changed fields only | changed fields | same-ID source |
| SUB-SAVE | valid form | Save OnSelect/SubmitForm | same returned/existing Guid | success clears draft and sets View; failure stays editable | form Updates | receipt or error | form.LastSubmit/Errors |
| SUB-CANCEL | unsaved form | Cancel OnSelect | selected ID | discard local edits and restore canonical record | no write | no false success | detail source |
| DETAIL-NAV | valid selected record | child action | selected Guid | Navigate exact child and retain selection | shared state only | N/A | child filtered gallery |

## Data Entry Label Contracts

| Required input | Persistent label | Region |
| --- | --- | --- |
| Submission Name | `Submission Name` | identity |
| Submission Reference | `Submission Reference` | identity |
| Submission Status | `Submission Status` | lifecycle |
| Line of Business | `Line of Business` | classification |
| Submission Type | `Submission Type` | classification |
| Risk Rating | `Risk Rating` | risk |
| Underwriting Priority | `Underwriting Priority` | risk |
| Insured Account | `Insured Account` | relationships |
| Broker | `Broker` | relationships |
| Brokerage | `Brokerage` | relationships |
| Assigned Underwriter | `Assigned Underwriter` | relationships |
| Received Date | `Submission Received Date` | dates |
| Estimated Annual Premium | `Estimated Annual Premium` | commercial |
| Risk Description | `Risk Description` | risk |

## Mutation Lifecycle Evidence
- Create: receipt by returned ID and visible name/reference/status.
- Edit: same Guid, changed-field proof, omitted fields preserved.
- Cancel: source unchanged.
- Downstream: child navigation carries the same selected Guid.

## Mutation Field Ledger

| Field | Classification | Mechanism | Proof |
| --- | --- | --- | --- |
| `new_submissionreference`, `new_submissionname`, status/type/LOB/risk/priority | Changed | form submit/patch | same-ID visible values |
| insured/broker/brokerage/underwriter | Changed | lookup control/patch | lookup label in detail |
| received date/premium/risk description/requested/expected coverage fields | Changed | typed form controls | same-ID detail |
| `new_submissionsid` | Preserved | never rewritten | same Guid |

## Continuation Contracts
- SUB-CREATE captures `form.LastSubmit.new_submissionsid`; set `varIUMSSelectedSubmissionId`, `varSubFormMode="View"` and open no alternate record.
- On cancel clear `varSubDraftChanged`, `varSubCreatedId` and form mode then return to `scrSubmissions`.

## Functional Test Scenarios
- FT-SUB-OPEN: same-ID detail.
- FT-SUB-CREATE: valid create/result.
- FT-SUB-EDIT: same-ID update.
- FT-SUB-CANCEL: no source change.
- FT-SUB-SAVE-FAIL: stays editable/error.
- FT-DETAIL-NAV: exact child target with same submission ID.
- FT-SELECT-CLEAR: blank/missing ID no-record state.

## Imagery Assignments
None.

## Relevant Data Source Schemas
- `Submissions` exact fields listed in the index, with stable Guid.
- Lookups: `Insured Accounts.new_insuredaccountsid/new_accountname`, `Brokers.new_brokersid/new_brokername`, `Brokerages.new_brokeragesid/new_brokeragename`, `Underwriters.new_underwritersid/new_underwritername`.

## Relevant API Details
None.

## Required Variants
- `Form`: `Variant: Modern` or `Classic` may match existing app capability; no migration of existing controls.
- New controls use returned exact `ModernButton`, `ModernText`, `ModernTextInput`, `ModernCombobox`, `ModernDatePicker`.

## Control Decisions
- `describe_control("Form")`: create/edit Submission form, Classic family, `Layout: Vertical`.
- `describe_control("ModernCombobox")`: lookup and finite choice inputs.
- `describe_control("ModernDatePicker")`: typed dates.
- `describe_control("ModernTextInput")`: text/currency/number inputs.
- `describe_control("ModernButton")`: New/Edit/Save/Cancel/child navigation.
