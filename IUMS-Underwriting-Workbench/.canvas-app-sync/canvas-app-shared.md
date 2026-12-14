# Canvas App Shared Plan

## Aesthetic Direction

- Preserve the existing enterprise navy/white shell and neutral page background.
- Primary background: `RGBA(247, 249, 252, 1)`
- Surface: `RGBA(255, 255, 255, 1)`
- Accent: `RGBA(47, 84, 150, 1)`
- Text: `RGBA(31, 41, 55, 1)`; secondary `RGBA(107, 114, 128, 1)`; error `RGBA(180, 35, 24, 1)`
- Typography: Segoe UI; page title 20 semibold, section 16 semibold, body 14, caption 12.

## Visual Contract

- Keep existing header/sidebar, IUMS branding, 44px touch targets and search/profile regions.
- New/changed surfaces use white panels, neutral borders and restrained accent.
- Primary actions use `ModernButton` with `Appearance: =ButtonAppearance.Primary`; secondary/Cancel use Secondary or Outline; destructive actions use Secondary/Outline plus explicit confirmation/cancel.
- All identity, status, required form labels and save/cancel actions remain readable at narrow widths.

## Layout Strategy

- Preserve each existing screen's sole top-level responsive root and root vertical scroll.
- Use `ResponsiveRoot`, `NestedVisibleChildren`, `ScrollableRoot`, `HorizontalReflow`, `TouchTarget44`, `LongestLabelFit`, `FieldGroups`, `GalleryRows` and `ContrastPairs`.
- `scrSubmissionDetails` has one new sole root; do not create an inner scroll owner.
- Child galleries use bounded numeric viewports and positive row/template sizes; no permanent maximum height substitutes for live data.

## Imagery

### Asset Pool

None.

### Screen Assignments

None.

## Named State

- `varIUMSActiveDestination`: Text. Existing owner: shared navigation; preserve exact canonical destination and existing OnSelect bindings.
- `varIUMSNavOpen`: Boolean. Existing owner: shared menu state; preserve.
- `varIUMSSelectedSubmissionId`: Guid/Blank. Owner: `scrSubmissions.SUB-OPEN`; consumer: `scrSubmissionDetails` and all child screens. Set to the selected `Submissions.new_submissionsid`; clear only on explicit cancel/back that exits selection.
- `varSubFormMode`: Text/Blank. Owner: `scrSubmissionDetails`. Values: `View`, `New`, `Edit`, `Blank`; reset after Save success/cancel.
- `varSubCreatedId`: Guid/Blank. Owner: `scrSubmissionDetails.SUB-CREATE`; set to `form.LastSubmit.new_submissionsid`, clear after its details transition and on cancel.
- `varSubDraftChanged`: Boolean. Owner: submission forms/child forms. Set on input change; reset on successful save/cancel.
- Selection validity: `LookUp(Submissions, new_submissionsid = varIUMSSelectedSubmissionId)`. No mock fallback; blank/missing selection shows an explicit no-selection surface.
- Submission list: live/unbounded `Submissions`; no collection seed; no fixed maximum.
- Child views: live/unbounded source subsets, filtered by `new_Submission` relationship to `varIUMSSelectedSubmissionId`; no fixed maximum or mock cache.
- Child stable IDs: `Risk Locations.new_risklocationsid`, `Submission Coverages.new_submissioncoveragesid`, `Submission Documents.new_submissiondocumentsid`, `Underwriting Reviews.new_underwritingreviewsid`, `AI Risk Assessments.new_airiskassessmentsid`, `Submission Activities.new_submissionactivitiesid`; all mutations preserve/create the correct same source Guid.
- Loading/error/empty state names are screen-local and must not overwrite navigation state.

## Control Naming

- Preserve all existing control names and creation keywords/versions.
- New controls use app-unique screen prefixes: `Sub`, `Sdt`, `Rlo`, `Cov`, `Doc`, `Uwr`, `Air`, `Act`.
- Repeated forms/galleries instantiate names under the owning screen prefix.
- No prefixes may duplicate existing controls.

## Cross-Screen Contracts

- `scrSubmissions` row Details opens `scrSubmissionDetails` after setting `varIUMSSelectedSubmissionId`.
- `scrSubmissionDetails` related navigation targets: `scrRiskLocations`, `scrCoverages`, `scrDocuments`, `scrUnderwritingReviews`, `scrAIRiskAssessments`, `scrActivities`.
- Child screens receive only `varIUMSSelectedSubmissionId`; they filter their own source by `new_Submission` and preserve the existing shell/nav.
- Back in details/children returns to the originating screen only; restore the same selected submission ID and do not reseed it.
- Broker/Brokerage/Insured Account screens do not gain business CRUD in this plan.
- AI view invokes no prompt, flow or connector.

## YAML Conventions

- Formula properties start `=`.
- YAML-sensitive formulas use block scalar `|-`.
- Dataverse names with spaces are quoted: e.g. `Risk Locations`, `Submission Coverages`, `Submission Documents`, `Underwriting Reviews`, `AI Risk Assessments`, `Submission Activities`.
- Choice labels use schema exact `.Value` values. Lookup displays use the lookup entity's canonical display field returned by Dataverse.
- Use `ButtonAppearance.Primary/Secondary/Outline`, `TextInputType.*`, `DateTimeZone.Local`, `ValidationState.Error/None` only as supported by returned metadata.
