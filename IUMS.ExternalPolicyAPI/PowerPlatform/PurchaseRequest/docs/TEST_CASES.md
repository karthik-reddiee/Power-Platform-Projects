# Test scenarios and verified results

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

- Live `INR 15000 intake`: **PASS**, request `0c091243-71df-4de4-b823-b945227e6261`, recorded levels `1`, state `100000007`, stage-history rows `0`. [Run](https://make.powerautomate.com/environments/c3a11860-6317-e2da-89c6-a35845dfcb0d/flows/75500f47-6ec7-f60a-ab24-9c8b10e77884/runs/08584067040034906268788703119CU08).
- Live `INR 50000 intake`: **PASS**, request `c65604d6-7f15-42e7-a198-617b58c41899`, recorded levels `2`, state `100000007`, stage-history rows `0`. [Run](https://make.powerautomate.com/environments/c3a11860-6317-e2da-89c6-a35845dfcb0d/flows/75500f47-6ec7-f60a-ab24-9c8b10e77884/runs/08584067040034849370345338344CU26).
- Live `INR 150000 intake`: **PASS**, request `c55482ef-da54-4eb7-b2e1-9ca13d8031f5`, recorded levels `3`, state `100000007`, stage-history rows `0`. [Run](https://make.powerautomate.com/environments/c3a11860-6317-e2da-89c6-a35845dfcb0d/flows/75500f47-6ec7-f60a-ab24-9c8b10e77884/runs/08584067040034711552245612742CU21).
- Live `INR 0 intake`: **PASS**, request `5e5bb0c0-8533-4fb3-bb6a-969ea64d9667`, recorded levels `None`, state `100000006`, stage-history rows `0`. [Run](https://make.powerautomate.com/environments/c3a11860-6317-e2da-89c6-a35845dfcb0d/flows/75500f47-6ec7-f60a-ab24-9c8b10e77884/runs/08584067040030377227811596883CU20).

- Additional `change-guard`: **PASS**, request `49c3b4f3-d293-49b5-9b39-1f573090dcb5`.
- Additional `recovery`: **PASS**, request `faea1762-6601-45c0-a276-a623a45db601`.
- Duplicate replay: **PASS**.

23 offline contracts evaluate expressions extracted from the generated definitions; they are not substitutes for connector or human-approval UAT. Expression syntax, unique action names and sibling dependencies were also checked. The model-driven app passed server validation; browser UI end-to-end rendering was not exercised. Security configuration was read back; effective-user isolation tests await real account/profile assignments.

Before production: execute all three approval paths, all three rejection paths, self-approval attempts under real low-privilege accounts, assignee/reassignment protection, mailbox delivery, reminders, expiry, late responses, duplicate-event races and post-approval failure handling. Verify Dataverse results and approval history for each; record actual run IDs and outcomes.

Synthetic rows are retained with AUTOTEST names for review. Cleanup is administrator-controlled; do not delete audit history merely to enable a retry.

## Real three-level approval UAT

Request `1007` (`faf032b4-edc6-48e3-aeb1-85642fc88aae`), INR 150000; checked 2026-11-17T10:11:49.926316+00:00. Required levels: 3; submission state: 100000004; current level: 1.

- Intake: Succeeded; [run evidence](https://make.powerautomate.com/environments/c3a11860-6317-e2da-89c6-a35845dfcb0d/flows/75500f47-6ec7-f60a-ab24-9c8b10e77884/runs/08584066966038974255379060180CU29).
- Approvals: Running; [run evidence](https://make.powerautomate.com/environments/c3a11860-6317-e2da-89c6-a35845dfcb0d/flows/905c5ccc-5073-72d7-9130-e8a930dc5a13/runs/08584066965936735913194056971CU09).

Human responses and final outcome remain unverified until the designated approvers respond and the resulting records are checked. A waiting approval is not a completed end-to-end test. Earlier safe intake cases used inactive configuration; this new test uses the verified active approvers.
