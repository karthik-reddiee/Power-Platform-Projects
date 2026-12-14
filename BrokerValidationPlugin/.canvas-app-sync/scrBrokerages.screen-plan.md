# Screen Plan: Brokerages

## Assignment
- Action: Create
- Target file: `/Users/wallstreet62/Desktop/IUMS-Underwriting-Workbench/.canvas-app-sync/scrBrokerages.pa.yaml`
- YAML key: `scrBrokerages`
- Control name prefix: `Brg`

## Specification
- Purpose: Phase 1 Brokerages destination shell.
- Layout: sole responsive `conBrgRoot`; shared sidebar/header/main composition.
- Applied policies: `ResponsiveRoot`, `NestedVisibleChildren`, `ScrollableRoot`, `HorizontalReflow`, `TouchTarget44`, `LongestLabelFit`, `ContrastPairs`.
- Controls: `txtBrgPageTitle`, shared nav, search, notification/profile and empty main surface.
- Data binding: none.
- Navigation: shared exact NAV-01 through NAV-11.
- State: canonical active destination `"Brokerages"`.

## Required Record Fields
None.

## State-Driven Surface Visibility
None.

## Required Actions
| Action | Preconditions | Entry point and event | Source and stable ID | Transition and postcondition | Mutation write set | Receipt proof set | Observer and evidence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| NAV-01 through NAV-11 | Nav item selected | ModernButton OnSelect | N/A | Set active destination and Navigate exact target | Shared state only | N/A | Target/title/nav |
| NAV-SEARCH-SHELL | None | `txtBrgSearch` | N/A | Accept text only | N/A | N/A | Search entry visible |

## Data Entry Label Contracts
Search input accessible label and placeholder only.

## Mutation Lifecycle Evidence
None.

## Mutation Field Ledger
None.

## Functional Test Scenarios
| Scenario | Given | When | Then | Evidence surface | Boundary or negative case |
| --- | --- | --- | --- | --- | --- |
| FT-NAV-SUCCESS | Brokerages active | Select nav item | Exact target/title opens | Header/nav | No invalid target |
| FT-SHELL-SEARCH | Brokerages active | Enter text | Text accepted | Search input | No filter/result |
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
