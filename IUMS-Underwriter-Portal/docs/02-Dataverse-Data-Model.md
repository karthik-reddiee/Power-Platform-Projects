# Dataverse Data Model

The 13 sources below are verified in [power.config.json](../power.config.json) and represented by generated models under `src/generated/models/`. Names and entity sets are taken from the checked-in configuration.

| Table | Logical name | Entity set | Primary key |
|---|---|---|---|
| Insured Accounts | `new_insuredaccounts` | `new_insuredaccountses` | `new_insuredaccountsid` |
| Brokerages | `new_brokerages` | `new_brokerageses` | `new_brokeragesid` |
| Brokers | `new_brokers` | `new_brokerses` | `new_brokersid` |
| Underwriters | `new_underwriters` | `new_underwriterses` | `new_underwritersid` |
| Submissions | `new_submissions` | `new_submissionses` | `new_submissionsid` |
| Risk Locations | `new_risklocations` | `new_risklocationses` | `new_risklocationsid` |
| Coverages | `new_coverages` | `new_coverageses` | `new_coveragesid` |
| Submission Coverages | `new_submissioncoverages` | `new_submissioncoverageses` | `new_submissioncoveragesid` |
| Submission Documents | `new_submissiondocuments` | `new_submissiondocumentses` | `new_submissiondocumentsid` |
| Underwriting Reviews | `new_underwritingreviews` | `new_underwritingreviewses` | `new_underwritingreviewsid` |
| Submission Activities | `new_submissionactivities` | `new_submissionactivitieses` | `new_submissionactivitiesid` |
| Policies | `new_policies` | `new_policieses` | `new_policiesid` |
| AI Risk Assessments | `new_airiskassessments` | `new_airiskassessmentses` | `new_airiskassessmentsid` |

## Important application fields

| Table | Important fields and lookups |
|---|---|
| Insured Accounts | `new_accountname`, `new_accountreference`, `new_accountstatus`, `new_accounttype`, `new_industry`, contact/address/revenue fields |
| Brokerages | `new_brokeragename`, `new_brokeragereference`, `new_brokeragestatus`, `new_brokeragetype`, `new_specialization`, contact/address/license fields |
| Brokers | `new_brokername`, `new_brokerreference`, `new_brokerstatus`, contact fields, `new_specialization`, `_new_brokerage_value` |
| Underwriters | `new_underwritername`, `new_underwriterreference`, `new_underwriterstatus`, `new_department`, `new_specialization`, workload and contact fields |
| Submissions | `new_submissionreference`, `new_submissionname`, status/risk/priority/line/type choices, dates, premium, coverage and notes; `_new_insuredaccount_value`, `_new_brokerage_value`, `_new_broker_value`, `_new_assignedunderwriter_value` |
| Risk Locations | location/address fields, location type/risk/construction/exposure choices, booleans, `_new_submission_value` |
| Coverages | name/reference/code, description, status/type/line choices, limits, deductible, dates and risk-assessment flag |
| Submission Coverages | `_new_submission_value`, `_new_coverage_value`, status, requested/quoted amounts, deductibles, premium, dates and approval flag |
| Submission Documents | `_new_submission_value`, `_new_reviewedby_value`, name/reference/type/status, description, dates, mandatory flag, review fields and File column `new_documentfile` |
| Underwriting Reviews | `_new_submission_value`, `_new_underwriter_value`, review name/reference/type/status/date, recommendation, risk ratings, comments and recommended amounts |
| Submission Activities | `_new_submission_value`, `_new_assignedunderwriter_value`, `_new_relatedbroker_value`, name/subject/type/status/priority, dates, description, outcome and follow-up flag |
| Policies | policy name/reference/status/type, dates, premium/payable/insured value, payment frequency, renewable flag and `_new_insuredaccount_value` / `_new_insuredaccounts_value` |
| AI Risk Assessments | `_new_submission_value`, assessment name/date, summary, classification, risk factors, missing information, broker questions, recommendations and review status |

## Verified lookup graph

```mermaid
erDiagram
  INSURED_ACCOUNTS ||--o{ SUBMISSIONS : "lookup"
  BROKERAGES ||--o{ BROKERS : "lookup"
  BROKERAGES ||--o{ SUBMISSIONS : "lookup"
  BROKERS ||--o{ SUBMISSIONS : "lookup"
  UNDERWRITERS ||--o{ SUBMISSIONS : "assigned lookup"
  SUBMISSIONS ||--o{ RISK_LOCATIONS : "lookup"
  SUBMISSIONS ||--o{ SUBMISSION_COVERAGES : "lookup"
  COVERAGES ||--o{ SUBMISSION_COVERAGES : "lookup"
  SUBMISSIONS ||--o{ SUBMISSION_DOCUMENTS : "lookup"
  SUBMISSIONS ||--o{ UNDERWRITING_REVIEWS : "lookup"
  SUBMISSIONS ||--o{ SUBMISSION_ACTIVITIES : "lookup"
  SUBMISSIONS ||--o{ AI_RISK_ASSESSMENTS : "lookup"
  INSURED_ACCOUNTS ||--o{ POLICIES : "lookup"
```

The application does not document a direct Submission-to-Policy relationship because the generated Policy model exposes the Insured Account lookup, not a Submission lookup.
