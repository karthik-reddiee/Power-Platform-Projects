# Power Automate Flows

The React repository contains no exported `.zip`, JSON definition, or connection-reference definition for the Power Automate flows. Therefore exact trigger expressions, conditions, action order, recipients, connector configuration and active/inactive state cannot be verified from source control. The names below are the flows identified for the IUMS solution and should be audited in the authenticated Power Platform environment before operational changes.

| Flow | Intended purpose | Repository evidence |
|---|---|---|
| IUMS - New Submission Notification | Notify relevant users when a submission is created or reaches its notification condition | Name only; trigger/actions/recipients unavailable here |
| IUMS - Document Review Notification | Notify when a document requires review or changes review state | Name only; exact configuration unavailable here |
| IUMS - Missing Information Notification | Notify broker/underwriting users when information is required | Name only; exact configuration unavailable here |
| IUMS - Overdue Activity Reminder | Remind owners about overdue submission activities | Name only; schedule/condition/recipients unavailable here |

These flows are background platform automation. The Code App does not call them directly, and no frontend flow invocation endpoint is present in the repository.

## AI generation flow

`IUMS - Generate AI Risk Assessment` and the `IUMS - Underwriting Risk Analyzer` prompt are external Power Platform assets. The React code only reads AI Risk Assessment rows and permits controlled review-status updates. The flow, prompt output contract, persistence mappings, run history and current health must be verified in Power Automate/AI Builder. Do not describe the AI workflow as fully verified based on this repository alone.
