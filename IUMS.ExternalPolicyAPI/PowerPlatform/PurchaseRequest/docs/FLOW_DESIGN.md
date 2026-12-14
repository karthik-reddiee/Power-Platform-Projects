# Flow design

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
