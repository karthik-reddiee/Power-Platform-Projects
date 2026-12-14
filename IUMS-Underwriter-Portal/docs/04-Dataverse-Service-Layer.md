# Dataverse Service Layer

## Two layers

Files under `src/generated/` are produced by the Power Apps tooling. They contain typed models, choice maps and SDK service classes. They must not be manually edited because regeneration would overwrite changes.

Files under `src/services/` are application-owned wrappers. They select verified columns, set ordering/page sizes, expose domain-friendly names, resolve relationships and provide typed read/write methods.

Each of the 13 tables has an application-owned wrapper with `getAll`, `getById` and, where permitted by the module, create/update/delete methods. `serviceUtils.unwrapResult` centralizes SDK result failure handling.

## CRUD and bindings

Create and update payloads use generated base types. Lookup relationships use bindings such as:

```ts
{ "new_Submission@odata.bind": `/new_submissionses(${submissionId})` }
```

Choice values are numeric generated constants; the UI uses the generated maps for labels. Components never call generated services directly.

## Files

The generated Submission Documents service exposes `upload`, `downloadFile` and `deleteFileOrImage` for the Dataverse File column `new_documentfile`. The application wrapper exposes upload/download helpers and the document page offers file selection and download. Binary operations remain subject to Dataverse permissions and runtime configuration.

## Example flow

```mermaid
sequenceDiagram
  participant C as React component
  participant W as application wrapper
  participant G as generated service
  participant D as Dataverse
  C->>W: getAll({ filter, select })
  W->>G: retrieveMultipleRecordsAsync
  G->>D: authenticated SDK request
  D-->>G: typed records / operation result
  G-->>W: result
  W-->>C: typed records or thrown error
```

The same pattern applies to mutations, with explicit confirmation in the UI before deletes and refresh after successful writes.
