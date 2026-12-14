"""Generate requested documentation from saved metadata and verified test/deployment artifacts."""
import json
from pathlib import Path
from platform_api import ROOT,ENV,ORG,SOLUTION
A=ROOT/'artifacts';D=ROOT/'docs';D.mkdir(exist_ok=True)
def load(name,default=None):
 p=A/name;return json.loads(p.read_text()) if p.exists() else default
schema=load('schema.deployment.json')['tables'];flows=load('flows.deployment.json',{});app=load('app.deployment.json',{});live=load('tests/live-intake.results.json',{});extra=load('tests/additional-live.results.json',{});connection=load('approvals.connection.json',{})
flowtable='| Flow | Saved state | Purpose |\n|---|---|---|\n'
purposes={'WF_Purchase_Request_Approval':'Intake, validation, ownership, policy, approvers and idempotent dispatch','WF_Purchase_Request_Sequential_Approvals':'Sequential Manager → Finance → Director, decisions, history and final notification','WF_Purchase_Request_Reminders':'Hourly source-filtered reminders and deadline blocking','WF_Purchase_Request_Admin_Recovery':'Secured administrator retry flag; pre-approval failures only','WF_Purchase_Request_Change_Guard':'Invalidate edited submitted data, including employee/currency lookups','WF_Purchase_Request_Creation_Guard':'Reject invalid initial states and pre-existing decisions'}
for name,purpose in purposes.items():
 f=flows.get(name,{});flowtable+=f"| `{name}` | {'Enabled' if f.get('statecode')==1 else 'Draft / off'} | {purpose} |\n"
(D/'README.md').write_text(f'''# Workflow 2 — Purchase Request & Multi-Level Approval Automation

Implemented in **{SOLUTION}**, environment `{ENV}`. Status recorded 17 November 2026 (Asia/Kolkata).

[Open Purchase Request Management]({app.get('appUrl',ORG)})

The existing Purchase Requests and Employee Onboarding tables are reused. Four supporting tables, six solution-aware flows, native request/configuration forms and views, three security roles and three field-security profiles provide the implementation.

**Business approval UAT is not complete.** All approver configuration records intentionally remain inactive placeholders without real user lookups. Actual approval requests/responses have not been tested and no request has been marked approved by a fabricated response. Replace the placeholders, assign appropriate access, and enable the approval worker only after the readiness checks in DEPLOYMENT.md.

Standard Approvals connection: **{'Connected' if connection.get('configured') else 'not configured'}**. Dataverse and Outlook references reuse the existing solution connections. The sequential worker is kept off while real accounts are unavailable.

{flowtable}

Safe live tests verified intake routing for INR 15,000 / 50,000 / 150,000 and rejection of an invalid zero amount. Approval-stage records remained zero. Additional live-test results are recorded in TEST_CASES.md; offline checks are explicitly distinguished from live approval tests.

Use the app to create a new request, select the employee, complete mandatory details and submit in INR. The form defaults currency to INR and initial state to Submitted. Requesters are create/read-only; administrators handle corrections and controlled recovery. The original EMP001 record and unrelated IUMS / onboarding components were not modified.

Documentation: [Architecture](ARCHITECTURE.md), [Data model](DATA_MODEL.md), [Flow design](FLOW_DESIGN.md), [Approval logic](APPROVAL_LOGIC.md), [Tests](TEST_CASES.md), [Deployment](DEPLOYMENT.md).

Source definitions are in `../artifacts/flows/`; verified metadata, configuration, deployment state and test evidence are in `../artifacts/`. Scripts are local deployment/verification utilities; business processing runs in Power Automate and Dataverse.
''')
(D/'ARCHITECTURE.md').write_text('''# Architecture

```mermaid
flowchart TD
  A[Employee submits in Power Apps] --> B[Purchase Requests / Submitted]
  B --> C[WF_Purchase_Request_Approval]
  C --> D[Unique execution claim]
  D --> E[Validate request, owner and INR policy]
  E --> F[Resolve enabled, distinct internal approvers]
  F -->|Invalid / unresolved| X[Validation or Configuration Error + history + employee email]
  F -->|Valid| G[Freeze business snapshot + Ready for Approval]
  G --> H[Sequential Approvals worker]
  H --> M[Manager]
  M -->|Approve and required| N[Finance]
  N -->|Approve and required| O[Director]
  M -->|Reject| R[Rejected + comments + final history + employee email]
  N -->|Reject| R
  O -->|Reject| R
  O -->|All required approvals complete| S[Approved + final date + history + employee email]
  M -->|Only Manager required| S
  N -->|Only Manager and Finance required| S
  Q[Hourly reminders] --> P[Pending history rows / deadlines]
  P --> H
  P -->|Expired| Z[Block request; ignore late decisions]
  U[Business field modified] --> V[Change guard]
  V --> W[Invalidate submitted request; retain history]
  Y[Authorized operator sets Recovery Requested] --> J[Pre-approval recovery eligibility]
  J -->|No financial approval issued| B
```

Requests are mutable financial proposals only until submission. The submitted snapshot is immutable authorization context. Worker checks before each stage, after each response and before final completion prevent approvals from authorizing changed data. A separate modification guard catches edits, including lookup changes; it reads secured snapshots through Get a row rather than relying on webhook payload values.

Separate intake and approval execution keep short validation runs independent of long-running human responses. The reminder sweep is bounded and filtered at the source; recently reminded records do not block newer eligible records. No Teams dependency is introduced.

Main intake filters Submitted transitions and selected submission-state changes. Worker filters Ready for Approval. Recovery filters the secured recovery flag. Creation guard only processes invalid initial rows. The modification guard can evaluate after internal updates but writes nothing unless business data changed; its own Invalidated update is outside its source filter, preventing loops.

All components are members of Insurance Underwriting Management. Connection references hold authentication bindings. Environment variables hold environment URL, operations email and business timezone. Policy and approver configuration are Dataverse records, not workflow literals.
''')
model='''# Data model

Names below were read from live metadata; the unusual plural spelling is intentional.

| Table | Logical name | Entity set | Primary key |
|---|---|---|---|
'''
for n,t in schema.items():model+=f"| {n} | `{t['LogicalName']}` | `{t['EntitySetName']}` | `{t['PrimaryIdAttribute']}` |\n"
model+='''| Employee Onboarding (reused) | `new_employeeonboardingg` | `new_employeeonboardinggs` | `new_employeeonboardinggid` |

Employee identity uses `new_email`, `new_employeename`, `new_employeeid`, `new_department` and `new_manageremail`. `new_employeeid` is a text business identifier, never a lookup GUID. EMP001's external manager email is unchanged; its explicit Manager configuration override takes precedence and remains inactive until replaced.

The existing overall Approval Status global choice is preserved: Pending=100000000, Approved=100000001, Rejected=100000002, Not Required=100000003. The **column is now secured**. Technical validation/configuration/execution outcomes are represented separately by Submission State; they are not fabricated financial rejections.

Submission State: Draft=100000000; Submitted=100000001; Validating=100000002; Ready for Approval=100000003; In Approval=100000004; Completed=100000005; Validation Failed=100000006; Configuration Error=100000007; Execution Failed=100000008; Invalidated=100000009.

Stage decisions: Pending=100000000; Approved=100000001; Rejected=100000002; Not Required=100000003; Invalidated=100000004; Expired=100000005; Validation Failed=100000006; Configuration Error=100000007; Execution Error=100000008. Approval level is System=100000000, Manager=100000001, Finance=100000002, Director=100000003, Final=100000004.

Requested Amount is the existing Money column. INR is explicitly validated; `_base` amount and demo exchange rates are never used for thresholds. Required Date is DateOnly / TimeZoneIndependent; its calendar date is compared with today's date in the configured business timezone.

Department on the request is a snapshot of the employee department, not a second department master. Existing request numbering `{SEQNUM:4}` is preserved.

```mermaid
erDiagram
  new_employeeonboardingg ||--o{ new_purchaserequests : requested_by
  new_employeeonboardingg ||--o{ new_prapproverconfiguration : manager_override
  new_purchaserequests ||--o{ new_prapprovalhistory : decisions
  new_purchaserequests ||--o{ new_prworkflowexecutionlog : executions
  systemuser ||--o{ new_prapproverconfiguration : designated_user
  systemuser ||--o{ new_prapprovalhistory : approver
```

Verified navigation properties: Requested By=`new_RequestedBy`; configuration employee=`new_Employee`; configuration user=`new_User`; history request=`new_PurchaseRequest`; history approver=`new_Approver`; execution-log request=`new_PurchaseRequest`.

New history/log relationships restrict parent deletion to preserve audit references. History records retain the original request, designated approver, stage, decision, comments, timestamps, approval ID, sequence and run correlation. History is not packed into one text field. Logs are separately restricted to automation operators.

## Columns

'''
for n,t in schema.items():
 model+=f'### `{n}`\n\n| Column | Type | Secured |\n|---|---|---|\n'
 for a in t['Attributes']:
  if not a.get('IsCustomAttribute') or a.get('AttributeOf') or a['AttributeType'] in ['Virtual','Uniqueidentifier'] or a.get('IsLogical'):continue
  model+=f"| `{a['LogicalName']}` | {a['AttributeType']} | {'Yes' if a.get('IsSecured') else 'No'} |\n"
 model+='\n'
(D/'DATA_MODEL.md').write_text(model)
(D/'FLOW_DESIGN.md').write_text('''# Flow design

## Intake

`WF_Purchase_Request_Approval` uses the native Dataverse added/modified trigger, selecting changes to `new_submissionstate` and filtering Submitted only. Message choice values were verified from callback-registration metadata: Added=1, Deleted=2, Modified=3, Added or Modified=4.

A deterministic execution-log primary key claims the initial submission using the request GUID. Replayed events either see a non-Submitted current row and exit, or hit the same unique claim and exit without issuing work. Protected recovery tokens create a new audited attempt only through the recovery flow.

Validation requires title, existing employee, positive requested amount, current/future required date, category, justification and INR currency. The employee email must resolve to the request owner's enabled internal system user, preventing an ordinary requester from submitting as another employee. Missing information and ownership errors update Submission State, record system history and notify the resolvable requester.

One active `Default-INR` policy determines the number of levels. Manager resolves through an employee-specific configuration override, otherwise through the employee's manager email; Finance and Director use default role configuration. Required accounts must resolve to enabled internal users; configured user lookups must match. Required approvers must differ from the requester and from each other. Missing/inactive/ambiguous configuration blocks processing before any approval.

On success, the intake records the immutable business snapshot, cached identities, required levels and submission date. It commits the successful intake claim before publishing Ready for Approval, avoiding a race with the worker. One submission notification is sent before dispatch.

## Sequential worker

The worker separately claims its protected worker GUID and requires a successful intake claim. It uses three explicit stages, not an unnecessary task loop. Each required stage:

1. Reads and compares the current request to the submitted snapshot.
2. Resolves the designated system user and grants read-only access to the request.
3. Creates pending history with a real approver lookup and configurable deadline.
4. Notifies the employee that the stage is pending.
5. Calls Standard Approvals, Approve/Reject first responder, one assigned internal account, notifications enabled and reassignment disabled.
6. Validates the response's outcome and responder email.
7. Rechecks the submitted snapshot and state before applying the decision.
8. Stores comments, actual response date when available and approval ID. An earlier rejection stops later stages and marks unstarted stages Not Required.

The approval details include request number, employee, department, category, description, vendor, amount, date, justification and deadline. All required successful decisions lead to Approved, Final Approval Date, final history and an employee notification. A rejection records reason/history and notifies the employee.

A post-decision notification failure does not erase an Approved/Rejected result. It is separately logged for resend. Approval attempts are not automatically recreated after a financial decision.

## Reliability

All six flows have TRY/CATCH/FINALLY scopes and explicit run-after paths. Dataverse updates/reads use bounded exponential retry. Claim creation, approval creation and emails do not blindly retry non-idempotent side effects. Errors remain visible in execution logs and failed runs; primary processing failures also alert the configured operations mailbox when available.

Hourly reminders use pending history, per-policy reminder spacing and deadlines, with source filtering and bounded sequential processing. Expiry blocks the request and preserves history; late responses cannot authorize it. Technical approval wait is bounded to seven days. An outstanding approval may still be visible to the assignee after the business deadline until it is cancelled/times out; administrators must reconcile/cancel it rather than issue a duplicate.

The change guard reads secured fields using Get a row and compares all submitted business fields, including the employee and currency lookups. It invalidates edited requests and preserves previous decisions. The creation guard rejects illegal initial states/decisions; field security prevents non-administrators from writing Approved on creation.

## Recovery

An authorized administrator/operator repairs a validation/configuration failure, then sets secured `new_recoveryrequested=true`. The Modified trigger filters that flag. After rereading the row it requires the flag still to be true, an eligible failed state and zero financial-stage history. It creates a fresh protected token, clears the flag, resubmits, and preserves all previous logs/history. Duplicate flag deliveries after clearing do nothing.

Recovery is refused after any financial approval stage was issued. Those cases require explicit reconciliation/cancellation and administrator-controlled handling; this implementation never blindly reissues approvals. No public HTTP recovery endpoint is deployed.
''')
(D/'APPROVAL_LOGIC.md').write_text('''# Approval logic and configuration

| Requested amount in INR | Required hierarchy |
|---|---|
| Amount > 0 and ≤ Manager Only Limit (default 25,000) | Manager |
| Above Manager Only Limit and ≤ Finance Limit (default 1,00,000) | Manager → Finance |
| Above Finance Limit | Manager → Finance → Director |

Decimal amounts above 25,000 (for example 25,000.01) require Finance. Both monetary boundaries come from `new_prapprovalpolicy`, not literals scattered through flows. The default active policy is `Default-INR`; its fields are Manager Limit, Finance Limit, currency INR, approval deadline 72 hours and reminder interval 24 hours. Invalid or duplicated active policy rows block processing.

Approver records are in `new_prapproverconfiguration`: Role, Email, User lookup, Active Status, Approval Level and optional Employee override. Configuration keys are `Manager:<employee primary GUID>`, `Finance:Default`, and `Director:Default`. A Manager override takes precedence over `new_manageremail`; without an override, the employee's manager email must resolve to an enabled internal user.

Seeded placeholders are intentionally inactive:

| Role | Placeholder | User lookup | Activation |
|---|---|---|---|
| EMP001 Manager override | manager.approver@yourdomain.com | Empty | Off |
| Finance | finance.approver@yourdomain.com | Empty | Off |
| Director | director.approver@yourdomain.com | Empty | Off |

These are configuration records, not provisioned Microsoft 365 identities. Real accounts/licensing must be provided by the tenant administrator. Set the User lookup and matching internal email, confirm the stage level, then activate. The requester cannot be their own approver. Required levels use different approver identities.

Environment variables: `new_PR_EnvironmentUrl`, `new_PR_OperationsEmail`, `new_PR_TimeZone` (default India Standard Time). These are not credentials. Connections are held only in connection references.

Department/category labels use Dataverse formatted values when available. Required Date preserves its inspected TimeZoneIndependent calendar date; today's date is evaluated in the configured business timezone.
''')
tests='''# Test scenarios and verified results

No actual approval request or human response was fabricated. Real Approve/Reject integration tests are deliberately deferred until valid Microsoft 365 approver accounts are configured. A connected Standard Approvals connection alone does not supply those identities.

| Requested scenario | Executed evidence / result |
|---|---|
| 1. INR 15,000 Manager only | Live intake PASS: required levels=1; safely blocked by inactive approver configuration; full approval response NOT RUN |
| 2. INR 50,000 Manager + Finance | Live intake PASS: required levels=2; safely blocked; full approval response NOT RUN |
| 3. INR 1,50,000 all three | Live intake PASS: required levels=3; safely blocked; full approval response NOT RUN |
| 4. Manager rejects | Offline generated rejection-branch contract PASS; live approval NOT RUN |
| 5. Finance rejects | Offline generated rejection-branch contract PASS; live approval NOT RUN |
| 6. Director rejects | Offline generated rejection-branch contract PASS; live approval NOT RUN |
| 7. Missing manager | Live inactive/unresolved Manager configuration blocks intake; separate missing-manager branch checked offline |
| 8. Missing Finance approver | Offline required-Finance validation PASS; live multi-level cases blocked by inactive configuration; isolated positive-manager case NOT RUN |
| 9. Invalid amount | Live INR 0 validation PASS: Validation Failed, system history, employee notification, no stage approval |
| 10. Duplicate submission | Trigger-history replay executed; see result below for verified no-side-effect status |
| 11. Failure and recovery | Protected pre-approval recovery exercised; see result below. Post-approval reconciliation/retry NOT RUN |
| 12. Modified after submission | Administrator-created processing fixture edited; see result below. No approved decision was fabricated |

'''
for c in live.get('cases',[]):tests+=f"- Live `{c['scenario']}`: **{c.get('status')}**, request `{c['requestId']}`, recorded levels `{c.get('actualLevels')}`, state `{c.get('actualState')}`, stage-history rows `{c.get('approvalStageHistoryCount')}`. [Run]({c.get('runUrl','')}).\n"
tests+='\n'
for k,v in extra.items():tests+=f"- Additional `{k}`: **{v.get('status','Pending')}**, request `{v['requestId']}`.\n"
dup=load('tests/duplicate.results.json',{});tests+=f"- Duplicate replay: **{dup.get('status','Verification pending')}**.\n"
logic=load('tests/logic.results.json',[]);tests+=f'\n{len(logic)} offline contracts evaluate expressions extracted from the generated definitions; they are not substitutes for connector or human-approval UAT. Expression syntax, unique action names and sibling dependencies were also checked. The model-driven app passed server validation; browser UI end-to-end rendering was not exercised. Security configuration was read back; effective-user isolation tests await real account/profile assignments.\n'
tests+='''
Before production: execute all three approval paths, all three rejection paths, self-approval attempts under real low-privilege accounts, assignee/reassignment protection, mailbox delivery, reminders, expiry, late responses, duplicate-event races and post-approval failure handling. Verify Dataverse results and approval history for each; record actual run IDs and outcomes.

Synthetic rows are retained with AUTOTEST names for review. Cleanup is administrator-controlled; do not delete audit history merely to enable a retry.
'''
(D/'TEST_CASES.md').write_text(tests)
(D/'DEPLOYMENT.md').write_text(f'''# Deployment and readiness

## Current environment

- Environment: `{ENV}`; Dataverse: `{ORG}`.
- Existing solution: `{SOLUTION}`; no unrelated IUMS flow or Employee Onboarding record was changed.
- [Purchase Request Management app]({app.get('appUrl',ORG)}) — server validated and publication verified.
- Three solution connection references: existing Dataverse `new_sharedcommondataserviceforapps_51413`, existing Outlook `new_sharedoffice365_f047f`, new Standard Approvals `new_pr_approvals`.
- Standard Approvals connection is {'connected and bound' if connection.get('configured') else 'not configured'}.
- Default INR policy and inactive placeholder approvers are seeded. EMP001's original external manager email is not used when its explicit override exists.

## Complete before real approval processing

1. Provision/choose valid internal Manager, Finance and Director Microsoft 365 users. This deployment creates configuration records, not tenant identities or licenses.
2. In the app's administrative configuration, replace placeholder emails, select matching enabled internal User lookup values, confirm Approval Level 1/2/3 and activate. Required approvers must differ from the requester and each other.
3. Confirm INR policy thresholds, currency, deadline, reminder interval and the three environment-variable current values.
4. Use an appropriate dedicated connection/service account for production. Assign PR Automation Operator plus PR Automation Workflow Control to that account; keep financial result write access away from ordinary employees.
5. Assign real requesters the PR Requester role and PR Request Status Read Only profile; assign approvers PR Approver plus the read-only profile. Trusted recovery operators additionally need PR Recovery Operator profile. No user assignments were made automatically.
6. Grant each employee only Read/AppendTo access to their own Employee Onboarding row, so their lookup is available. Avoid giving all staff organization-wide employee access. The intake verifies employee identity against request ownership.
7. Check cumulative security roles: a broad existing role/profile can expand access. The requester role intentionally grants Create/Read/Append on own requests and no Write/Delete. Status/history are read-only; approval results and internal tokens are secured. Ordinary employees cannot approve their own request by writing column values.
8. Enable `WF_Purchase_Request_Sequential_Approvals` only after those checks, then execute the pending real approval/rejection tests. Draft worker state is deliberate while identities remain placeholders.
9. Confirm appropriate licenses, retention, organization-level auditing and operational ownership under the tenant's policies. New supporting tables have table-level audit enabled; approval history is retained independently.

## Submission and recovery

Use the app's New Purchase Request form; fill the employee, category, description, positive amount, required date and justification. INR and Submitted are initialized by the native form library. Requesters cannot edit submitted rows. A trusted operator can correct an eligible pre-approval failure and set Recovery Requested. The native recovery flow clears the flag, creates a new attempt token and retains prior history. It refuses requests with any financial-stage history.

## Local source and reproducibility

The `scripts/` directory contains additive schema deployment, configuration/security setup, flow generation, supported Dataverse Workflow API deployment, app deployment, syntax checks and safe tests. These helpers are scoped to the inspected source environment; inspect/remap target IDs before using them elsewhere. `secure_existing_status.py` is a one-time metadata helper using the existing Dataverse SDK; no custom .NET runtime/plugin is deployed. Authentication is obtained from the signed-in CLI and tokens are kept out of repository files.

For another environment, import the exported solution/package and provide target connection IDs and environment-variable current values. Dataverse solution export does not automatically include policy/approver data: import/seed those separately and remap employee/user lookups. Do not run source-environment AUTOTEST scripts in production.

## Operational limits and remaining UAT

- Human approval/rejection paths, reminders to real approvers, deadline expiry and late-response handling are implemented but have not been proven by actual approval tests.
- The technical wait timeout is seven days; the business deadline is configurable. Administrators must reconcile outstanding expired approvals; the workflow does not claim to have cancelled every external approval card.
- Reminder sweeps process up to 500 eligible rows per hour; monitor backlog and adjust validated capacity/scheduling for larger volumes.
- Post-approval failures require explicit reconciliation. Recovery intentionally does not recreate approvals once any financial-stage history exists.
- UI configuration/server validation were verified; effective-user access and browser-level submission UAT remain required after real identities are assigned.

References: [Dataverse flow APIs](https://learn.microsoft.com/en-us/power-automate/manage-flows-with-code), [Standard Approvals](https://learn.microsoft.com/en-us/connectors/approvals/), [column security](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/column-level-security), [model-driven app APIs](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/create-manage-model-driven-apps-using-code).
''')
print('Generated all seven requested Markdown documents and Mermaid diagrams.')

export=load('export.results.json',{})
if export.get('nativeSolutionExport')=='BLOCKED':
 with (D/'DEPLOYMENT.md').open('a') as f:f.write("\n## Native solution export blocker\n\nThe current full Insurance Underwriting Management export fails because its existing Broker Onboarding Process is missing backing table `new_brokeronboardingprocess`. This unrelated component was not changed. Its owner must resolve that export dependency, or an administrator can create a focused transport solution containing the existing purchase components without duplicating them. The provided `PurchaseRequestAutomation.source.zip` is a review/source bundle, **not** an importable Dataverse solution ZIP.\n")

current=load('configuration.user-supplied-pending.json',{})
if current:
 section="\n## Current supplied account configuration\n\nThis supersedes the original seed addresses above. All unresolved approvers remain inactive.\n\n| Role | Email | Readiness |\n|---|---|---|\n"
 for role in ['Manager','Finance','Director']:
  value=current.get(role,{})
  readiness='Active; tenant User, scoped read role and profile verified' if value.get('active') and value.get('eligibleTenantUserFound') else 'Inactive; eligible tenant User lookup required'
  section+=f"| {role} | {value.get('email') or 'Awaiting replacement account'} | {readiness} |\n"
 section+=f"\nFailure-alert current value: `{current.get('failureAlertEmail')}`. Existing automation ownership and administrator recovery access were retained. Real response testing remains pending; configuration verification does not prove approval delivery or human decisions.\n"
 with (D/'APPROVAL_LOGIC.md').open('a') as f:f.write(section)
 with (D/'DEPLOYMENT.md').open('a') as f:f.write(section)
 if all(current.get(r,{}).get('active') for r in ['Manager','Finance','Director']):
  replacements={
   'All approver configuration records intentionally remain inactive placeholders without real user lookups.':'All three approver mappings are active with verified enabled tenant User lookups and purchase-scoped read access.',
   'Replace the placeholders, assign appropriate access, and enable the approval worker only after the readiness checks in DEPLOYMENT.md.':'Complete the human approval/rejection tests and remaining production checks in DEPLOYMENT.md.',
   'The sequential worker is kept off while real accounts are unavailable.':'The sequential worker is enabled; no queued Ready requests existed at activation, and activation submitted no test requests.',
   'and remains inactive until replaced.':'and is active with the verified Manager account.',
   'No user assignments were made automatically.':'The three designated approvers have the PR Approver role and read-only status profile; requester/service-account assignments still require review.',
   'Draft worker state is deliberate while identities remain placeholders.':'The current worker is enabled with verified tenant approvers; actual response UAT remains pending.'}
  for filename in ['README.md','DATA_MODEL.md','DEPLOYMENT.md']:
   path=D/filename;content=path.read_text()
   for old,new in replacements.items():content=content.replace(old,new)
   path.write_text(content)

uat=load('tests/live-approval-uat.results.json',{})
if uat:
 request=uat.get('request',{})
 with (D/'TEST_CASES.md').open('a') as f:
  f.write(f"\n## Real three-level approval UAT\n\nRequest `{request.get('new_requestnumber')}` (`{uat.get('requestId')}`), INR {uat.get('amount')}; checked {uat.get('checkedAt')}. Required levels: {request.get('new_requiredlevels')}; submission state: {request.get('new_submissionstate')}; current level: {request.get('new_currentlevel')}.\n\n")
  for run in uat.get('runs',[]):
   f.write(f"- {run['phase']}: {run['status']}; [run evidence]({run['url']}).\n")
  f.write('\nHuman responses and final outcome remain unverified until the designated approvers respond and the resulting records are checked. A waiting approval is not a completed end-to-end test. Earlier safe intake cases used inactive configuration; this new test uses the verified active approvers.\n')
