# AI Risk Assessment

The generated model for `new_airiskassessments` defines these fields:

| Business value | Dataverse field | Type/use |
|---|---|---|
| Assessment name | `new_assessmentname` | Text |
| Assessment date | `new_assessmentdate` | Date/time |
| Submission | `new_Submission@odata.bind` / `_new_submission_value` | Lookup |
| Summary | `new_aiassessmentsummary` | Text/memo |
| Classification | `new_riskclassification` | Choice: Low, Medium, High, Unable to Determine |
| Risk factors | `new_riskfactors` | Text/memo |
| Missing information | `new_missinginformation` | Text/memo |
| Broker questions | `new_brokerquestions` | Text/memo |
| Recommendations | `new_underwriterrecommendations` | Text/memo |
| Review status | `new_reviewstatus` | Choice: Not Started, In Progress, Pending Information, Completed, On Hold |

## Frontend behavior

[RiskAssessmentsPage.tsx](../src/components/RiskAssessmentsPage.tsx) reads assessments, resolves the Submission lookup to a reference, filters by classification, and displays the generated content in the shared details view. Users can update only `new_reviewstatus`; the AI-generated summary, factors and recommendations are not editable. Create and delete actions are intentionally unavailable to preserve assessment history and provenance.

## AI workflow boundary

The repository does not contain the AI Builder prompt or Power Automate definition. The expected six-property JSON contract and the persistence design must be verified in the Power Platform environment, not inferred from the React code. The frontend does not invoke AI Builder or Power Automate directly.

The intended platform-side flow is:

```mermaid
flowchart LR
  S[Selected submission] --> F[Power Automate generation flow]
  F --> P[AI Builder prompt]
  P --> J[Validated assessment output]
  J --> A[(new_airiskassessments)]
  A --> UI[React assessment history and review status]
```

## Human review

The Code App distinguishes AI findings from human workflow by exposing a review-status update rather than allowing users to overwrite AI fields. Exact authorization and transition enforcement remains subject to Dataverse security and any environment-side business rules.
