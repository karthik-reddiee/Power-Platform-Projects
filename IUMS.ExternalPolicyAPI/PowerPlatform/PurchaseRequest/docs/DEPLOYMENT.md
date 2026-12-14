# Deployment and readiness

## Current environment

- Environment: `c3a11860-6317-e2da-89c6-a35845dfcb0d`; Dataverse: `https://org3da143fd.crm.dynamics.com`.
- Existing solution: `InsuranceUnderwritingManagement`; no unrelated IUMS flow or Employee Onboarding record was changed.
- [Purchase Request Management app](https://org3da143fd.crm.dynamics.com/main.aspx?appid=160588fa-ddcf-5b55-ac4f-c38b329ff6b0) — server validated and publication verified.
- Three solution connection references: existing Dataverse `new_sharedcommondataserviceforapps_51413`, existing Outlook `new_sharedoffice365_f047f`, new Standard Approvals `new_pr_approvals`.
- Standard Approvals connection is connected and bound.
- Default INR policy and inactive placeholder approvers are seeded. EMP001's original external manager email is not used when its explicit override exists.

## Complete before real approval processing

1. Provision/choose valid internal Manager, Finance and Director Microsoft 365 users. This deployment creates configuration records, not tenant identities or licenses.
2. In the app's administrative configuration, replace placeholder emails, select matching enabled internal User lookup values, confirm Approval Level 1/2/3 and activate. Required approvers must differ from the requester and each other.
3. Confirm INR policy thresholds, currency, deadline, reminder interval and the three environment-variable current values.
4. Use an appropriate dedicated connection/service account for production. Assign PR Automation Operator plus PR Automation Workflow Control to that account; keep financial result write access away from ordinary employees.
5. Assign real requesters the PR Requester role and PR Request Status Read Only profile; assign approvers PR Approver plus the read-only profile. Trusted recovery operators additionally need PR Recovery Operator profile. The three designated approvers have the PR Approver role and read-only status profile; requester/service-account assignments still require review.
6. Grant each employee only Read/AppendTo access to their own Employee Onboarding row, so their lookup is available. Avoid giving all staff organization-wide employee access. The intake verifies employee identity against request ownership.
7. Check cumulative security roles: a broad existing role/profile can expand access. The requester role intentionally grants Create/Read/Append on own requests and no Write/Delete. Status/history are read-only; approval results and internal tokens are secured. Ordinary employees cannot approve their own request by writing column values.
8. Enable `WF_Purchase_Request_Sequential_Approvals` only after those checks, then execute the pending real approval/rejection tests. The current worker is enabled with verified tenant approvers; actual response UAT remains pending.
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

## Native solution export blocker

The current full Insurance Underwriting Management export fails because its existing Broker Onboarding Process is missing backing table `new_brokeronboardingprocess`. This unrelated component was not changed. Its owner must resolve that export dependency, or an administrator can create a focused transport solution containing the existing purchase components without duplicating them. The provided `PurchaseRequestAutomation.source.zip` is a review/source bundle, **not** an importable Dataverse solution ZIP.

## Current supplied account configuration

This supersedes the original seed addresses above. All unresolved approvers remain inactive.

| Role | Email | Readiness |
|---|---|---|
| Manager | vduddukuri@wscs.ai | Active; tenant User, scoped read role and profile verified |
| Finance | vgundaboina@wscs.ai | Active; tenant User, scoped read role and profile verified |
| Director | snunugonda@wscs.ai | Active; tenant User, scoped read role and profile verified |

Failure-alert current value: `dummiemeh@gmail.com`. Existing automation ownership and administrator recovery access were retained. Real response testing remains pending; configuration verification does not prove approval delivery or human decisions.
