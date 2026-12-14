# Screen Plan: Brokers

## Assignment
- Action: Create
- Target file: `/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-sync/scrBrokers.pa.yaml`
- YAML key: `scrBrokers`
- Control name prefix: `Bro`

## Specification
- Purpose: Phase 1 Brokers destination shell.
- Layout: sole responsive `conBroRoot`; shared sidebar/header/main composition; no business content.
- Applied policies: `ResponsiveRoot`, `NestedVisibleChildren`, `ScrollableRoot`, `HorizontalReflow`, `TouchTarget44`, `LongestLabelFit`, `ContrastPairs`.
- Controls: `txtBroPageTitle`, shared nav buttons, search input, notification/profile controls and empty main surface.
- Data binding: no Dataverse binding.
- Navigation: shared exact NAV-01 through NAV-11 mappings.
- State: canonical active destination `"Brokers"`.

## Required Record Fields
None.

## State-Driven Surface Visibility
None.

## Required Actions
| Action | Preconditions | Entry point and event | Source and stable ID | Transition and postcondition | Mutation write set | Receipt proof set | Observer and evidence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| NAV-01 through NAV-11 | Nav item selected | ModernButton OnSelect | N/A | Set active destination and Navigate exact target | Shared state only | N/A | Target/title/nav |
| NAV-SEARCH-SHELL | None | `txtBroSearch` | N/A | Accept text only | N/A | N/A | Search entry visible |

## Data Entry Label Contracts
Search input uses accessible label and placeholder only.

## Mutation Lifecycle Evidence
None.

## Mutation Field Ledger
None.

## Functional Test Scenarios
| Scenario | Given | When | Then | Evidence surface | Boundary or negative case |
| --- | --- | --- | --- | --- | --- |
| FT-NAV-SUCCESS | Brokers active | Select nav item | Exact target/title opens | Header/nav | No invalid target |
| FT-SHELL-SEARCH | Brokers active | Enter text | Text accepted | Search input | No filter/result |
| FT-PRESERVE | Existing app present | Screen added | Existing sources unchanged | App | N/A |

## Imagery Assignments
None.

## Relevant Data Source Schemas
None.

## Relevant API Details
None.

## Required Variants
- `GroupContainer`: `AutoLayout`
- Modern control types: no Variant

## Control Decisions
- `describe_control("GroupContainer")`
- `describe_control("ModernButton")`
- `describe_control("ModernText")`
- `describe_control("ModernTextInput")`
- `describe_control("ModernIcon")`
- `describe_control("ModernAvatar")`
