# Data model

Names below were read from live metadata; the unusual plural spelling is intentional.

| Table | Logical name | Entity set | Primary key |
|---|---|---|---|
| new_purchaserequests | `new_purchaserequests` | `new_purchaserequestses` | `new_purchaserequestsid` |
| new_prapproverconfiguration | `new_prapproverconfiguration` | `new_prapproverconfigurations` | `new_prapproverconfigurationid` |
| new_prapprovalpolicy | `new_prapprovalpolicy` | `new_prapprovalpolicies` | `new_prapprovalpolicyid` |
| new_prapprovalhistory | `new_prapprovalhistory` | `new_prapprovalhistories` | `new_prapprovalhistoryid` |
| new_prworkflowexecutionlog | `new_prworkflowexecutionlog` | `new_prworkflowexecutionlogs` | `new_prworkflowexecutionlogid` |
| Employee Onboarding (reused) | `new_employeeonboardingg` | `new_employeeonboardinggs` | `new_employeeonboardinggid` |

Employee identity uses `new_email`, `new_employeename`, `new_employeeid`, `new_department` and `new_manageremail`. `new_employeeid` is a text business identifier, never a lookup GUID. EMP001's external manager email is unchanged; its explicit Manager configuration override takes precedence and is active with the verified Manager account.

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

### `new_purchaserequests`

| Column | Type | Secured |
|---|---|---|
| `new_approvaldeadline` | DateTime | Yes |
| `new_approvaldetails` | Memo | Yes |
| `new_approvalstatus` | Picklist | Yes |
| `new_businessjustification` | Memo | No |
| `new_currentapprovalid` | String | Yes |
| `new_currentlevel` | Integer | Yes |
| `new_department` | String | No |
| `new_description` | Memo | No |
| `new_directorapprovalstatus` | Picklist | Yes |
| `new_directorcomments` | Memo | Yes |
| `new_directoremail` | String | Yes |
| `new_employeeemail` | String | Yes |
| `new_finalapprovaldate` | DateTime | Yes |
| `new_financeapprovalstatus` | Picklist | Yes |
| `new_financecomments` | Memo | Yes |
| `new_financeemail` | String | Yes |
| `new_invalidated` | Boolean | Yes |
| `new_managerapprovalstatus` | Picklist | Yes |
| `new_managercomments` | Memo | Yes |
| `new_manageremail` | String | Yes |
| `new_policykey` | String | Yes |
| `new_priority` | Picklist | No |
| `new_processingtoken` | String | Yes |
| `new_purchasecategory` | Picklist | No |
| `new_recoveryrequested` | Boolean | Yes |
| `new_rejectionreason` | Memo | Yes |
| `new_requestedamount` | Money | No |
| `new_requestedamount_base` | Money | No |
| `new_requestedby` | Lookup | No |
| `new_requestnumber` | String | No |
| `new_requesttitle` | String | No |
| `new_requireddate` | DateTime | No |
| `new_requiredlevels` | Integer | Yes |
| `new_runid` | String | Yes |
| `new_submissiondate` | DateTime | Yes |
| `new_submissionsnapshot` | Memo | Yes |
| `new_submissionstate` | Picklist | No |
| `new_vendorname` | String | No |
| `new_workerclaimid` | String | Yes |

### `new_prapproverconfiguration`

| Column | Type | Secured |
|---|---|---|
| `new_active` | Boolean | No |
| `new_approvallevel` | Integer | No |
| `new_configurationkey` | String | No |
| `new_email` | String | No |
| `new_employee` | Lookup | No |
| `new_name` | String | No |
| `new_role` | Picklist | No |
| `new_user` | Lookup | No |

### `new_prapprovalpolicy`

| Column | Type | Secured |
|---|---|---|
| `new_active` | Boolean | No |
| `new_approvaltimeouthours` | Integer | No |
| `new_currencycode` | String | No |
| `new_financelimit` | Decimal | No |
| `new_managerlimit` | Decimal | No |
| `new_name` | String | No |
| `new_policykey` | String | No |
| `new_reminderhours` | Integer | No |

### `new_prapprovalhistory`

| Column | Type | Secured |
|---|---|---|
| `new_approvaldate` | DateTime | No |
| `new_approvalid` | String | No |
| `new_approvallevel` | Picklist | No |
| `new_approvalsequence` | Integer | No |
| `new_approver` | Lookup | No |
| `new_approveremail` | String | No |
| `new_comments` | Memo | No |
| `new_decision` | Picklist | No |
| `new_duedate` | DateTime | No |
| `new_lastreminder` | DateTime | No |
| `new_name` | String | No |
| `new_processingtoken` | String | No |
| `new_purchaserequest` | Lookup | No |
| `new_runid` | String | No |

### `new_prworkflowexecutionlog`

| Column | Type | Secured |
|---|---|---|
| `new_completedon` | DateTime | No |
| `new_correlationid` | String | No |
| `new_errordetails` | Memo | No |
| `new_executionstatus` | Picklist | No |
| `new_name` | String | No |
| `new_phase` | String | No |
| `new_processingtoken` | String | No |
| `new_purchaserequest` | Lookup | No |
| `new_runid` | String | No |
| `new_startedon` | DateTime | No |

