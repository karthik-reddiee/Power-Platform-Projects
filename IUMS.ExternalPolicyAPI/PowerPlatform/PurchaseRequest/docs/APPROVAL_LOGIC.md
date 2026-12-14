# Approval logic and configuration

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

## Current supplied account configuration

This supersedes the original seed addresses above. All unresolved approvers remain inactive.

| Role | Email | Readiness |
|---|---|---|
| Manager | vduddukuri@wscs.ai | Active; tenant User, scoped read role and profile verified |
| Finance | vgundaboina@wscs.ai | Active; tenant User, scoped read role and profile verified |
| Director | snunugonda@wscs.ai | Active; tenant User, scoped read role and profile verified |

Failure-alert current value: `dummiemeh@gmail.com`. Existing automation ownership and administrator recovery access were retained. Real response testing remains pending; configuration verification does not prove approval delivery or human decisions.
