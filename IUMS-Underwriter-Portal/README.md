# IUMS Underwriter Portal

Insurance Underwriting Management System (IUMS) is a React Code App for underwriters to review submissions, risks, supporting records and policies stored in Microsoft Dataverse. It provides a single underwriting workspace over the configured IUMS tables while using the authenticated Power Apps runtime.

## Key capabilities

- Dataverse-backed dashboard KPIs and submission analytics.
- Submission directory, filters, pagination, details workspace and CRUD.
- Management directories for all 13 configured IUMS tables.
- Shared CRUD dialogs, lookup resolution, generated choice labels, validation and error states.
- Dataverse File-column upload/download support for Submission Documents.
- Controlled Risk Assessment review-status updates that preserve AI-generated content and assessment history.
- Integration Diagnostics page for all 13 application-owned read services.

AI generation is platform-side. The Code App does not invoke AI Builder or Power Automate directly.

## Technology

React 19, TypeScript, Vite, `@microsoft/power-apps`, Power Apps Vite plugin, Microsoft Dataverse, Power Automate and AI Builder.

## Repository structure

| Path | Purpose |
|---|---|
| `src/components/` | React pages, forms, tables, navigation and details workspace |
| `src/services/` | Application-owned Dataverse wrappers and lookup resolution |
| `src/generated/models/` | Generated models and choice maps |
| `src/generated/services/` | Generated Power Apps SDK services |
| `.power/schemas/` | Power Apps data-source schemas |
| `power.config.json` | Code App environment and Dataverse sources |
| `docs/` | Technical documentation |

## Setup and execution

```bash
npm install
OPENSSL_CONF=/dev/null npm run dev
```

The checked-in configuration uses environment ID `c3a11860-6317-e2da-89c6-a35845dfcb0d` and local app URL `http://localhost:3000`. Authenticate with supported Power Platform tooling before opening the Power Apps local-player URL printed by the Vite plugin.

```bash
OPENSSL_CONF=/dev/null npm run lint
OPENSSL_CONF=/dev/null npm run build
```

See [System Architecture](docs/01-System-Architecture.md), [Dataverse Data Model](docs/02-Dataverse-Data-Model.md), [Deployment and Setup](docs/07-Deployment-and-Setup.md), and [Testing and Validation](docs/08-Testing-and-Validation.md).
