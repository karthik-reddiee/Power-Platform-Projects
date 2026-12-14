# Workflow 2 — Purchase Request & Multi-Level Approval Automation

Implemented in **InsuranceUnderwritingManagement**, environment `c3a11860-6317-e2da-89c6-a35845dfcb0d`. Status recorded 17 November 2026 (Asia/Kolkata).

[Open Purchase Request Management](https://org3da143fd.crm.dynamics.com/main.aspx?appid=160588fa-ddcf-5b55-ac4f-c38b329ff6b0)

The existing Purchase Requests and Employee Onboarding tables are reused. Four supporting tables, six solution-aware flows, native request/configuration forms and views, three security roles and three field-security profiles provide the implementation.

**Business approval UAT is not complete.** All three approver mappings are active with verified enabled tenant User lookups and purchase-scoped read access. Actual approval requests/responses have not been tested and no request has been marked approved by a fabricated response. Complete the human approval/rejection tests and remaining production checks in DEPLOYMENT.md.

Standard Approvals connection: **Connected**. Dataverse and Outlook references reuse the existing solution connections. The sequential worker is enabled; no queued Ready requests existed at activation, and activation submitted no test requests.

| Flow | Saved state | Purpose |
|---|---|---|
| `WF_Purchase_Request_Approval` | Enabled | Intake, validation, ownership, policy, approvers and idempotent dispatch |
| `WF_Purchase_Request_Sequential_Approvals` | Enabled | Sequential Manager → Finance → Director, decisions, history and final notification |
| `WF_Purchase_Request_Reminders` | Enabled | Hourly source-filtered reminders and deadline blocking |
| `WF_Purchase_Request_Admin_Recovery` | Enabled | Secured administrator retry flag; pre-approval failures only |
| `WF_Purchase_Request_Change_Guard` | Enabled | Invalidate edited submitted data, including employee/currency lookups |
| `WF_Purchase_Request_Creation_Guard` | Enabled | Reject invalid initial states and pre-existing decisions |


Safe live tests verified intake routing for INR 15,000 / 50,000 / 150,000 and rejection of an invalid zero amount. Approval-stage records remained zero. Additional live-test results are recorded in TEST_CASES.md; offline checks are explicitly distinguished from live approval tests.

Use the app to create a new request, select the employee, complete mandatory details and submit in INR. The form defaults currency to INR and initial state to Submitted. Requesters are create/read-only; administrators handle corrections and controlled recovery. The original EMP001 record and unrelated IUMS / onboarding components were not modified.

Documentation: [Architecture](ARCHITECTURE.md), [Data model](DATA_MODEL.md), [Flow design](FLOW_DESIGN.md), [Approval logic](APPROVAL_LOGIC.md), [Tests](TEST_CASES.md), [Deployment](DEPLOYMENT.md).

Source definitions are in `../artifacts/flows/`; verified metadata, configuration, deployment state and test evidence are in `../artifacts/`. Scripts are local deployment/verification utilities; business processing runs in Power Automate and Dataverse.
