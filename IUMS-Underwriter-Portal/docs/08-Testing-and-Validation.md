# Testing and Validation

## Automated checks

Run:

```bash
OPENSSL_CONF=/dev/null npm run lint
OPENSSL_CONF=/dev/null npm run build
```

The build validates TypeScript and the production Vite bundle. ESLint validates React and TypeScript source rules.

## Runtime checks

Open the application through the Power Apps local player, not only a plain browser tab. Confirm the signed-in user can read all 13 data sources and that the Integration Diagnostics page reports successful service calls.

### Read and navigation

1. Open Dashboard and verify KPIs come from Dataverse.
2. Open Submissions and a submission details workspace.
3. Visit each directory and verify loading, empty and error states.
4. Follow lookup and related-submission navigation.

### CRUD strategy

Use an approved test-data strategy and never alter production records merely to validate the UI. For each writable module, verify required fields, choices, lookups, save-state disabling, refresh after save, edit preservation and delete confirmation. Verify Dataverse dependency errors are shown instead of cascading deletes.

### Documents

Use a non-production/test document. Verify metadata creation, upload to `new_documentfile`, filename visibility, download bytes and permission failures. A metadata row without a successful file upload is not a stored document.

### Risk Assessments

Verify the directory and details content, classification/status filters, submission reference resolution and review-status-only editing. Confirm AI-generated fields remain unchanged and historical rows remain visible.

## Known limitations

- Power Automate and AI Builder definitions are external to this repository; exact flow run behavior needs environment-level verification.
- Runtime CRUD and file tests require approved Dataverse test records and permissions.
- Browser automation cannot substitute for Power Apps player authentication and connector behavior.
