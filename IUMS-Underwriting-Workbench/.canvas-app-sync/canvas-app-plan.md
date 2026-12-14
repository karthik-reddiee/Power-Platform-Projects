# Canvas App Plan

## Mode

EDIT

## Requirements

Plan Phases 3–11 for the existing IUMS Canvas App as a read/write implementation. Preserve the Dashboard, shell, sidebar, header and navigation. The only approved new screen is `scrSubmissionDetails`; no Brokers, Brokerages or Insured Accounts business CRUD is authorized.

## Change and Preservation Contract

- Requested delta: make `scrSubmissions` live and searchable/sortable; add selected-submission details and related navigation; create/edit submissions; implement child CRUD for Risk Locations and Coverages; document metadata/review and supported file behavior; review CRUD/details; existing-record AI display; selected-submission activity CRUD/details. Phase 11 is QA-only.
- Allowed changes: modify affected existing screen YAML and create only `scrSubmissionDetails.pa.yaml` under `.canvas-app-final`; planning only under `.canvas-app-sync`. No backend, flow, BPF, security, mock-data or editor-state changes beyond the ordered screen insertion.
- Preserve: `Screen1`, dashboard, shell/header/sidebar, exact nav destinations/order and existing nav handlers, and unchanged fields/layout outside changed main regions.
- Affected dependencies: `Submissions` is canonical; lookups are Brokers, Brokerages, Insured Accounts and Underwriters; child sources are Risk Locations, Submission Coverages, Submission Documents, Underwriting Reviews, AI Risk Assessments and Submission Activities.
- Assumptions: live sources and per-submission subsets are unbounded unless a named maximum is introduced; exact choice values and typed DateTime fields are used. No connector/prompt/flow exists. File behavior is limited to native control/source support.
- Evidence: schemas identify writable/delegatable sources, stable Guids and choice values; existing brokers/insured screens remain out of scope.

## Original Request Capability Inventory

| Requirement key | Original request clause | Capability family | Required outcome / scope | Required action(s) | Observer(s) | Scenario(s) |
| --- | --- | --- | --- | --- | --- | --- |
| PH3-SUBMISSIONS | Submissions gallery/search/status/LOB/type/risk/priority sorting, refresh/loading/empty/error | Data exploration | Live searchable/sortable submissions | SUB-REFRESH, SUB-SEARCH, SUB-SORT, SUB-OPEN | Gallery and state surfaces | FT-SUB-LIST, FT-SUB-SEARCH, FT-SUB-SORT, FT-SUB-EMPTY, FT-SUB-ERROR |
| PH4-SUBMISSION-DETAILS | Selected submission details and related navigation | Record detail/navigation | One selected record with child navigation | SUB-OPEN, DETAIL-NAV | Details/selected ID | FT-SUB-OPEN, FT-DETAIL-NAV, FT-SELECT-CLEAR |
| PH5-SUBMISSION-WRITE | Create/edit submissions using EditForm/SubmitForm or Patch | Primary-record mutation | Create/save submission by Guid | SUB-CREATE, SUB-EDIT, SUB-CANCEL, SUB-SAVE | Form and saved row/detail | FT-SUB-CREATE, FT-SUB-EDIT, FT-SUB-CANCEL, FT-SUB-SAVE-FAIL |
| PH6-RISK-LOCATIONS | Risk Locations CRUD | Child-record mutation | CRUD filtered by selected submission | RLO-CREATE, RLO-EDIT, RLO-DELETE, RLO-CANCEL | Location list/detail | FT-RLO-CRUD, FT-RLO-DELETE-CANCEL |
| PH6-COVERAGES | Submission Coverages CRUD | Child-record mutation | CRUD filtered by selected submission | COV-CREATE, COV-EDIT, COV-DELETE, COV-CANCEL | Coverage list/detail | FT-COV-CRUD, FT-COV-DELETE-CANCEL |
| PH7-DOCUMENTS | Document metadata/review; supported file behavior | Child-record mutation | Edit metadata/review; download existing/upload if native support succeeds | DOC-EDIT, DOC-REVIEW, DOC-FILE | Document list/detail | FT-DOC-METADATA, FT-DOC-REVIEW, FT-DOC-FILE |
| PH8-REVIEWS | Review CRUD/details/choices | Review mutation | Create/edit/delete choice-based reviews | UWR-CREATE, UWR-EDIT, UWR-DELETE, UWR-CANCEL | Review list/detail | FT-UWR-CRUD, FT-UWR-CHOICES |
| PH9-AI-DISPLAY | Existing AI records only | Data exploration | Read/display existing records; no prompt/connector | AI-READ | AI detail/list | FT-AI-DISPLAY, FT-AI-NO-INVOKE |
| PH10-ACTIVITIES | Activity CRUD/details filtered by submission | Child-record mutation | Create/edit/delete/display activities | ACT-CREATE, ACT-EDIT, ACT-DELETE, ACT-CANCEL | Activity list/detail | FT-ACT-CRUD, FT-ACT-FILTER |
| PH11-QA | QA of changed experience | Resilience/accessibility | Layout, validation, journeys and preservation | QA-PRESERVE | all changed surfaces | FT-PRESERVE-SHELL, FT-NARROW, FT-ERROR-EMPTY |

## Requirement Coverage

| Requirement | Planned affordance | Fidelity |
| --- | --- | --- |
| Submissions list | Live Gallery with search, finite status/LOB/type/risk/priority filters, sorting and refresh | Exact |
| Selected details | `scrSubmissionDetails` bound by immutable Guid; relationship sections navigate to child screens | Exact |
| Submission create/edit | EditForm/SubmitForm or Patch with lookups and typed choices/dates/currency | Exact |
| Risk locations/coverages | Filtered list/detail plus create/edit/delete receipt | Exact |
| Documents | Metadata/review editing; existing-file hyperlink download; native attachment UI only if native write succeeds | Approximation: no external API |
| Reviews | CRUD/detail with exact choice values | Exact |
| AI | Existing-record read only | Exact |
| Activities | Create/edit/delete/detail filtered by selected submission | Exact |
| QA | No scope expansion; preserve shell/navigation | Exact |

## Required Record Fields

| Field key | Screen | Record surface | Required field | Source field | Presentation requirement |
| --- | --- | --- | --- | --- | --- |
| SUB-REFERENCE | scrSubmissions / scrSubmissionDetails | Submission row/detail | Submission reference | `Submissions.new_submissionreference` String | Full text; blank as em dash |
| SUB-NAME | scrSubmissions / scrSubmissionDetails | Submission row/detail | Submission name | `Submissions.new_submissionname` String | Full text; blank as em dash |
| SUB-STATUS | scrSubmissions / scrSubmissionDetails | Submission row/detail | Status | `Submissions.new_submissionstatus` OptionSet | Exact `.Value`: Draft, Submitted, Under Review, Information Required, Quoted, Bound, Declined, Withdrawn |
| SUB-LOB | scrSubmissions / scrSubmissionDetails | Submission row/detail | Line of business | `Submissions.new_lineofbusiness` OptionSet | Property/Casualty/Marine/Financial Lines/General Liability/Commercial Package |
| SUB-TYPE | scrSubmissionDetails | Submission detail | Submission type | `Submissions.new_submissiontype` OptionSet | New Business/Renewal/Endorsement |
| SUB-RISK | scrSubmissionDetails | Submission detail | Risk rating | `Submissions.new_riskrating` OptionSet | Low/Medium/High/Critical |
| SUB-PRIORITY | scrSubmissionDetails | Submission detail | Priority | `Submissions.new_underwritingpriority` OptionSet | Low/Normal/High/Urgent |
| SUB-INSURED | scrSubmissionDetails | Detail | Insured account | `Submissions.new_InsuredAccount` lookup | Lookup label |
| SUB-BROKER | scrSubmissionDetails | Detail | Broker | `Submissions.new_Broker` lookup | Lookup label |
| SUB-BROKERAGE | scrSubmissionDetails | Detail | Brokerage | `Submissions.new_Brokerage` lookup | Lookup label |
| SUB-UNDERWRITER | scrSubmissionDetails | Detail | Assigned underwriter | `Submissions.new_AssignedUnderwriter` lookup | Lookup label |
| RLO-IDENTITY | scrRiskLocations | Location row/detail | Name/reference/risk | `Risk Locations.*` | Full identity/status/risk; Guid stable |
| COV-IDENTITY | scrCoverages | Coverage row/detail | Name/status/amount | `Submission Coverages.*` | Full name/status/amount; Guid stable |
| DOC-IDENTITY | scrDocuments | Document row/detail | Name/type/status/review | `Submission Documents.*` | Full identity/status/comments |
| UWR-IDENTITY | scrUnderwritingReviews | Review row/detail | Name/status/recommendation | `Underwriting Reviews.*` | Full identity/status/recommendation |
| AI-IDENTITY | scrAIRiskAssessments | AI row/detail | Name/date/classification/status/summary | `AI Risk Assessments.*` | Existing records only |
| ACT-IDENTITY | scrActivities | Activity row/detail | Name/type/status/priority/date | `Submission Activities.*` | Full identity and typed date |

## State-Driven Surface Visibility

| Surface key | Owner screen | Surface control | State predicate | Visible and hidden states |
| --- | --- | --- | --- | --- |
| SUB-LOADING | scrSubmissions | local role | `varSubLoading` | Visible during initial/refresh reads; hidden otherwise |
| SUB-ERROR | scrSubmissions | local role | `varSubError && !varSubLoading` | Visible after read failure; hidden in loading/success |
| SUB-FORM-MODE | scrSubmissionDetails | form surface | `varSubFormMode="New" || "Edit"` | Form visible in create/edit; detail visible in View |
| CHILD-EMPTY | affected child screen | local role | successful read and selected subset zero | Empty only after success |

## Action Contracts

| Requested action | Preconditions | Entry point | Owner screen | Control and event | Source and stable ID | Transition and postcondition | Mutation write set | Receipt proof set | Observer and evidence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SUB-REFRESH | Submissions loaded | Refresh | scrSubmissions | Refresh OnSelect | `Submissions.new_submissionsid` Guid | Re-read live source and reapply search/filter/sort | N/A | N/A | Gallery/loading/error/empty |
| SUB-SEARCH | Screen loaded | Search/filter controls | scrSubmissions | live filter controls | `Submissions` | Filter/recompute gallery | N/A | N/A | matching/zero rows |
| SUB-SORT | Gallery loaded | sort controls | scrSubmissions | finite sort/direction | received/status/LOB/type/risk/priority fields | exact selected sort | N/A | N/A | gallery order |
| SUB-OPEN | Eligible row | Details action | scrSubmissions | row OnSelect | `new_submissionsid` Guid | set selected ID and navigate | shared state only | N/A | details same ID |
| SUB-CREATE | no unsaved form | New | scrSubmissionDetails | New control + form | `Submissions`; no Guid | submit and capture returned Guid | submission fields | name/reference/status/LOB | canonical list/detail |
| SUB-EDIT | selected record | Edit | scrSubmissionDetails | EditForm/Submit | existing `new_submissionsid` | prepopulate, save same Guid | changed fields only | changed fields | same-ID source |
| SUB-CANCEL | unsaved form | Cancel | scrSubmissionDetails | Cancel | same existing/returned ID | discard local changes; return detail/list | no write | no false success | canonical record |
| RLO-* / COV-* / UWR-* / ACT-* | selected submission | New/Edit/Delete | child screen | form/buttons | child stable Guid + submission lookup | create/edit same-ID/delete/cancel | child fields | Feedback: Receipt | filtered gallery/detail |
| DOC-EDIT/REVIEW | selected document | Edit/Review | scrDocuments | form Submit | `new_submissiondocumentsid` Guid | update metadata/review same ID | fields in ledger | status/comments/reviewer/date | same-ID row/detail |
| DOC-FILE | hyperlink or attachment | Download/Attach | scrDocuments | Launch/ModernAttachments | `new_documentfile` | Launch existing hyperlink; upload only if native write succeeds | file field on success | filename/value or preserve | source-bound file |
| AI-READ | records exist | entry/refresh | scrAIRiskAssessments | live gallery/detail | `new_airiskassessmentsid` Guid | filter by submission and display existing values | N/A | N/A | existing values |

## Mutation Lifecycle Evidence

| Action | Receipt binding | Canonical source and observer | Destination and observer | Stable ID | Synchronization | Destination focus |
| --- | --- | --- | --- | --- | --- | --- |
| SUB-CREATE | name/reference/status | `Submissions` gallery/detail | same live row | returned Guid | refresh canonical source | open returned details |
| SUB-EDIT | changed fields | selected submission | same-ID row/detail | preserve Guid | no alternate cache | remain detail/View |
| RLO/COV/DOC/UWR/ACT mutations | same-ID changed identity/status | each source filtered by submission | same source/gallery | preserve/create Guid | refresh filtered list | same-ID detail or clear |

## Mutation Field Ledger

| Action | Field | Classification | Canonical pre-state/input | Write or preservation mechanism | Receipt/proof binding | Post-state observer |
| --- | --- | --- | --- | --- | --- | --- |
| SUB-CREATE | reference, name, status, type, LOB, lookups, received date, premium, risk, priority | Changed | form values and finite choices | create | name/reference/status/LOB | canonical list/detail |
| SUB-EDIT | changed form fields | Changed | live same-ID record | submit by stable Guid | changed fields | same-ID detail/list |
| SUB-EDIT | `new_submissionsid` and relationships omitted by edit | Preserved | canonical existing values | never rewrite identity or accidental relationships | static write proof | same Guid |
| RLO mutations | name/reference/address/location type/construction/exposures/risk/lat/long/status/submission | Changed | live row/form | Patch/SubmitForm by Guid | same-ID fields | filtered gallery |
| COV mutations | name/status/requested/quoted amounts/deductible/dates/notes/approved/submission | Changed | live row/form | Patch/SubmitForm by Guid | same-ID fields | filtered gallery |
| DOC review | description/type/status/mandatory/dates/review/comments/reviewer/submission/file | Changed | live row/form | Patch/SubmitForm same Guid | status/comments/reviewer/date | same-ID document |
| UWR mutations | name/reference/type/status/date/recommendation/risk ratings/summary/comments/decline/amounts/deductible/premium/underwriter/submission | Changed | live row/form | Patch/SubmitForm same Guid | status/recommendation/underwriter | filtered gallery/detail |
| ACT mutations | name/reference/subject/type/status/priority/outcome/description/dates/follow-up/underwriter/broker/submission | Changed | live row/form | Patch/SubmitForm same Guid | name/type/status/date | filtered gallery/detail |

## Continuation Contracts

| Create action | Returned stable-ID binding | Downstream action/event | Downstream target | Successful clear | Cancellation clear |
| --- | --- | --- | --- | --- | --- |
| SUB-CREATE | `varSubCreatedId = form.LastSubmit.new_submissionsid` | open created submission | `varIUMSSelectedSubmissionId` | clear draft/mode; View | clear draft and return list |
| child create | returned source Guid | edit/detail row | same child Guid + submission ID | clear draft | clear draft, retain selection |

## Functional Test Matrix

| Scenario | Given | When | Then | Evidence surface | Boundary/negative |
| --- | --- | --- | --- | --- | --- |
| FT-SUB-LIST | live submissions | open/refresh | live gallery fields | gallery | loading/empty/error truthful |
| FT-SUB-SEARCH | mixed data | enter/filter | matching rows | gallery | no match empty |
| FT-SUB-SORT | multiple values | select sort | exact order | gallery | null values stable/blank |
| FT-SUB-OPEN | eligible row | select details | same-ID details | detail | missing ID no-record |
| FT-SUB-CREATE | valid form | save | new canonical row/detail | list/detail | invalid blocks |
| FT-SUB-EDIT | existing record | change/save | same Guid updates | detail/list | failure unchanged/error |
| FT-SUB-CANCEL | unsaved form | cancel | source unchanged | detail/list | reopen canonical |
| FT-SUB-SAVE-FAIL | write fails | submit | no false success | form/error | no duplicate |
| FT-DETAIL-NAV | selected submission | select child section | child filter same ID | child gallery | no rows empty |
| FT-RLO-CRUD | selected submission | create/edit/delete/cancel | same-ID or removal | location list/detail | invalid/cancel unchanged |
| FT-COV-CRUD | selected submission | create/edit/delete/cancel | same-ID or removal | coverage list/detail | invalid/cancel unchanged |
| FT-DOC-METADATA | document | edit | same-ID metadata update | document | invalid choice blocked |
| FT-DOC-REVIEW | document | review/save | status/comments/reviewer/date update | document | invalid blocked |
| FT-DOC-FILE | file value exists | download/upload | existing link opens/native upload succeeds | file control | unavailable remains truthful |
| FT-UWR-CRUD | selected submission | create/edit/delete | finite choices/same-ID | review | invalid/cancel unchanged |
| FT-UWR-CHOICES | review form | select choices | exact finite values | review fields | unknown blank blocked |
| FT-AI-DISPLAY | existing records | open | existing fields display | AI gallery/detail | none empty |
| FT-AI-NO-INVOKE | no connector | open/refresh | no prompt/flow call | AI screen | read failure error |
| FT-ACT-CRUD | selected submission | create/edit/delete/cancel | same-ID activity update/removal | activity | invalid/cancel unchanged |
| FT-ACT-FILTER | selected submission | open | only matching child rows | activity gallery | unrelated excluded |
| FT-PRESERVE-SHELL | changed screen | render/back nav | dashboard/shell/nav unchanged | shell | no app-wide reset |
| FT-NARROW | <640px | open changed screen | fields/actions reachable | root | no clipped Save/Delete |
| FT-ERROR-EMPTY | failure/no rows | open/refresh/save | distinct error/empty/validation | state surfaces | no false success |

## Data Entry Label Contracts

| Required input | Persistent visible label | Shared field region |
| --- | --- | --- |
| Submission name | `Submission Name` | submission identity |
| Submission reference | `Submission Reference` | submission identity |
| Submission status | `Submission Status` | submission lifecycle |
| Line of business | `Line of Business` | submission classification |
| Submission type | `Submission Type` | submission classification |
| Risk rating | `Risk Rating` | submission risk |
| Underwriting priority | `Underwriting Priority` | submission risk |
| Insured account | `Insured Account` | submission relationships |
| Broker | `Broker` | submission relationships |
| Brokerage | `Brokerage` | submission relationships |
| Assigned underwriter | `Assigned Underwriter` | submission relationships |
| Risk location fields | exact visible schema labels | risk-location form |
| Coverage fields | exact visible schema labels | coverage form |
| Document fields | exact visible schema labels | document form |
| Review fields | exact visible schema labels | review form |
| Activity fields | exact visible schema labels | activity form |

## Layout Budget Contracts

| Screen/container | Applied policies | Instance measurements | Protected controls |
| --- | --- | --- | --- |
| changed main regions | `ResponsiveRoot`, `NestedVisibleChildren`, `ScrollableRoot`, `HorizontalReflow`, `TouchTarget44`, `LongestLabelFit`, `ContrastPairs`, `GalleryRows` | preserve sole root scroll and 44px targets; phone fields/actions reflow | titles/search/actions/identity/status/Save/Delete/Cancel |
| scrSubmissionDetails | `FieldGroups`, `HorizontalReflow`, `ScrollableRoot`, `TouchTarget44` | View/Edit/New remain readable and child links reachable | identity, form actions, relationships |
| child galleries/forms | `GalleryRows`, `FieldGroups`, `LongestLabelFit`, `ScrollableRoot` | fixed numeric gallery viewport; rows wrap/stack | stable ID, identity, status, primary action |

## Viewport Containment Contracts

| Screen | Root control | Layout variant | Width/height | Overflow |
| --- | --- | --- | --- | --- |
| scrSubmissions | `conSubRoot` | AutoLayout | Parent.Width/Parent.Height | existing root vertical scroll |
| scrSubmissionDetails | sole new root | AutoLayout | Parent.Width/Parent.Height | root vertical scroll |
| scrRiskLocations | `conRloRoot` | AutoLayout | Parent.Width/Parent.Height | root vertical scroll |
| scrCoverages | `conCovRoot` | AutoLayout | Parent.Width/Parent.Height | root vertical scroll |
| scrDocuments | `conDocRoot` | AutoLayout | Parent.Width/Parent.Height | root vertical scroll |
| scrUnderwritingReviews | `conUwrRoot` | AutoLayout | Parent.Width/Parent.Height | root vertical scroll |
| scrAIRiskAssessments | `conAirRoot` | AutoLayout | Parent.Width/Parent.Height | root vertical scroll |
| scrActivities | `conActRoot` | AutoLayout | Parent.Width/Parent.Height | root vertical scroll |

## Temporal Ordering Contracts

| Ordering key | Source | Sort field | Storage semantics | Input/normalization | Canonical binding | Invalid/blank |
| --- | --- | --- | --- | --- | --- | --- |
| SUB-RECEIVED | Submissions | `new_submissionreceiveddate` | typed DateTime | date picker/local DateTime | descending where used | blank sorts last |
| CHILD-DATES | date-bearing child | named date field | typed DateTime | date picker/local DateTime | descending where used | blank remains blank |

## Working Directory

`/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-final`

## Discovery Summary

- Existing screens: `Screen1`, `scrSubmissions`, `scrBrokers`, `scrBrokerages`, `scrInsuredAccounts`, `scrRiskLocations`, `scrCoverages`, `scrDocuments`, `scrUnderwritingReviews`, `scrAIRiskAssessments`, `scrActivities`
- Layout: mixed existing responsive AutoLayout shells
- Data sources: all 12 native Dataverse sources; no external APIs

## Dispatch

| Action | Screen | Target File | YAML Key | Name Prefix | Screen Brief |
| --- | --- | --- | --- | --- | --- |
| Modify | Submissions | `/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-final/scrSubmissions.pa.yaml` | `scrSubmissions` | `Sub` | `/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-sync/scrSubmissions.screen-plan.md` |
| Create | Submission Details | `/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-final/scrSubmissionDetails.pa.yaml` | `scrSubmissionDetails` | `Sdt` | `/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-sync/scrSubmissionDetails.screen-plan.md` |
| Modify | Risk Locations | `/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-final/scrRiskLocations.pa.yaml` | `scrRiskLocations` | `Rlo` | `/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-sync/scrRiskLocations.screen-plan.md` |
| Modify | Coverages | `/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-final/scrCoverages.pa.yaml` | `scrCoverages` | `Cov` | `/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-sync/scrCoverages.screen-plan.md` |
| Modify | Documents | `/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-final/scrDocuments.pa.yaml` | `scrDocuments` | `Doc` | `/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-sync/scrDocuments.screen-plan.md` |
| Modify | Underwriting Reviews | `/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-final/scrUnderwritingReviews.pa.yaml` | `scrUnderwritingReviews` | `Uwr` | `/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-sync/scrUnderwritingReviews.screen-plan.md` |
| Modify | AI Risk Assessments | `/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-final/scrAIRiskAssessments.pa.yaml` | `scrAIRiskAssessments` | `Air` | `/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-sync/scrAIRiskAssessments.screen-plan.md` |
| Modify | Activities | `/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-final/scrActivities.pa.yaml` | `scrActivities` | `Act` | `/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-sync/scrActivities.screen-plan.md` |

## App Changes

### Before builders

- Add `varIUMSSelectedSubmissionId` (Guid/Blank), `varSubFormMode` (Text: View/New/Edit/Blank), `varSubCreatedId` (Guid/Blank), `varSubDraftChanged` (Boolean).
- Initialize selection and mode blank/false; no business seed or cache.
- Preserve `varIUMSActiveDestination` and `varIUMSNavOpen`.

### After builders

- Insert `scrSubmissionDetails` after `scrSubmissions` in `ScreensOrder`.
- No `ComponentDefinitionsOrder` change.

## Editor State Changes

Final `ScreensOrder`: `Screen1`, `scrSubmissions`, `scrSubmissionDetails`, `scrBrokers`, `scrBrokerages`, `scrInsuredAccounts`, `scrRiskLocations`, `scrDocuments`, `scrUnderwritingReviews`, `scrAIRiskAssessments`, `scrActivities`, `scrCoverages`.

`ComponentDefinitionsOrder`: None.
