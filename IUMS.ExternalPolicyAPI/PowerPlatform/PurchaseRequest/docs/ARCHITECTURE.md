# Architecture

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
