# Frontend Architecture

`src/main.tsx` mounts the React application. `App.tsx` owns the active page and selected submission ID, while `Sidebar` and `Header` provide global navigation and search.

## Component organization

- `Dashboard.tsx`: Dataverse-backed KPIs, charts and recent submissions.
- `SubmissionsPage.tsx` and `SubmissionTable.tsx`: central directory, filters, pagination and submission CRUD.
- `SubmissionDetailsPage.tsx`: overview, risk/coverages, documents, reviews/activities and AI assessment tabs.
- `ManagementPage.tsx`: shared directory, filters, pagination, details and CRUD action plumbing for management tables.
- `ManagementCrudDialog.tsx`: reusable create/edit modal with text, email, phone, number, date, Boolean, choice and file controls.
- Individual `*Page.tsx` files: verified field mappings, lookup options and service callbacks for each table.
- `IntegrationDiagnosticsPage.tsx`: read-only runtime checks for all 13 wrappers.

## Navigation and state

The sidebar groups pages into Workspace, Underwriting and Operations. `App` changes the active page without a router dependency. Opening a submission sets `selectedSubmissionId`; the details workspace then loads the selected record and related records.

Pages use local React state for loading, error, filters, pagination, selected records and modal saving. Effects load Dataverse data with cancellation guards where needed. Mutation callbacks refresh the relevant directory after a successful operation.

## Lookups and choices

Generated lookup IDs such as `_new_submission_value` are passed to `lookupService.resolveLookupNames` for display. Forms persist relationships with generated `@odata.bind` properties. Choice maps exported by generated models convert numeric values into labels and populate form options.

## Search, filtering and pagination

Directories normalize a shared search term and filter mapped searchable text. Status and module-specific filters are derived from loaded records. `ManagementPage` slices the filtered array into pages; submissions has additional status, risk and priority controls.

## Error handling

Services unwrap SDK operation results and throw meaningful errors. Components show loading, retry, error and empty states; mutation failures are surfaced in the modal or page. Delete operations use explicit browser confirmation and do not cascade records.
