# System Architecture

## Overview

IUMS is a client-side Power Apps Code App. React renders the user interface; the Power Apps SDK supplies an authenticated Dataverse client in the Power Apps runtime. React components call application-owned services, not generated SDK classes directly.

```mermaid
flowchart LR
  U[Underwriter] --> P[Power Apps local player / Code App runtime]
  P --> R[React + TypeScript + Vite]
  R --> S[Application-owned service wrappers]
  S --> SDK[Generated Power Apps Dataverse SDK services]
  SDK --> D[(Microsoft Dataverse)]
  D --> F[Power Automate flows]
  F --> N[Notification connectors]
  F --> AI[AI Builder prompt]
  AI --> D
```

`power.config.json` identifies the Code App, environment and Dataverse connector. Its environment ID is `c3a11860-6317-e2da-89c6-a35845dfcb0d`, and its local app URL is `http://localhost:3000`.

## Runtime data flow

1. A user opens the Code App in the Power Apps player.
2. The runtime initializes the configured Dataverse data sources using the signed-in connection.
3. A page calls an application-owned wrapper such as `submissionService.getAll()`.
4. The wrapper applies verified `$select`, filter, ordering and page-size options to a generated service.
5. The SDK returns a typed operation result; `serviceUtils.unwrapResult` converts failures to exceptions.
6. Components map choice numbers to generated labels and resolve lookup IDs through `lookupService`.
7. React renders loading, error, empty, directory and details states.

Power Automate and AI Builder are platform-side integrations. Their definitions are not stored in this repository; consult the Power Platform environment for exact flow actions and prompt configuration.
