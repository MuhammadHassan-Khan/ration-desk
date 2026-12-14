# Plan: Keep stock

- Spec: specs/02-stock/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

Pending client questions (spec §7) are NOT treated as confirmed requirements. The "running low" level in particular is still pending with the client; we use the working rule from the spec and keep it as ONE constant so the client's answer is a one-line change.

## 1. Approach
Stock is a small object inside the same desk data as families, so everything saves and reloads together. `addStock` accepts only a known item and a whole number above 0, then adds it; nothing in this feature can push stock below 0. The package table (R13) becomes one exported helper `packageFor(members)` used by tests now and by distribution in feature 03. `getLowStockItems` compares stock against one constant `LOW_LEVEL`. Tests first: `tests/02-stock.test.ts` from the acceptance criteria, then build the functions.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | `addStock`, `getStock`, `getLowStockItems` and the new exported `packageFor`. AGENTS.md §10 must add `packageFor` to the name list. |
| tests/02-stock.test.ts | new | tests for R11 to R15 |
| app/stock/page.tsx | new | stock table, add-stock form, low warnings |

## 3. Data
```
{ families: [ ... ],
  stock: { flour: 50, rice: 20, sugar: 5, oil: 5, daal: 5 },
  distributions: [ ... ] }
```
A brand-new desk (no saved data) starts with all five items at 0 (R11). Only these five keys ever exist — there is no sixth item.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| addStock(item: string, quantity: number) | item name and a number | `{ ok: true }` or `{ ok: false, error }` | R12 (whole number > 0, known item), R15 |
| getStock() | none | `{ flour, rice, sugar, oil, daal }` | R11, R15 |
| getLowStockItems() | none | array of items below the warning level | R14 |
| packageFor(members: number) | family size (1-20) | `{ flour, rice, sugar, oil, daal }` for Small or Large | R13 |
| (unexported) `LOW_LEVEL` | constant | flour 10, rice 5, sugar 2, oil 2, daal 2 | R14 - WORKING RULE, PENDING client answer |

## 5. Screens
Every screen has a small menu with links to the other pages. **Stock** screen: one row per item showing its name, unit and current amount; a form with an item choice and a quantity box and an **Add stock** button; rows whose amount is below the warning level show a clear "running low" warning (a warning only — it never blocks adding or handing out). The two packages (Small: 1-4 members, Large: 5 or more members) are shown so the volunteer knows what will be handed out. The warning level is the pending client question, so the screen just displays whatever `getLowStockItems()` returns.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R11 a new desk shows five items at 0 and no sixth | R11-a, R11-b | tests/02-stock.test.ts |
| R12 adding a valid whole number increases the item | R12-a, R12-b | tests/02-stock.test.ts |
| R12 adding 0, a negative or a fraction is refused | R12-c, R12-d, R12-e | tests/02-stock.test.ts |
| R12 an unknown item name is refused | R12 (unknown item) | tests/02-stock.test.ts |
| R13 package for 1, 4, 5 and 20 members | R13-a, R13-b, R13-c, R13-d | tests/02-stock.test.ts |
| R14 below the level warns, exactly at the level does not | R14-a, R14-b, R14-c | tests/02-stock.test.ts |
| R15 stock is never negative after any allowed change | R15-a, R15-b (full hand-out cases run in tests/03-distribution.test.ts) | tests/02-stock.test.ts |

## 7. Risks
- The "running low" level is PENDING the client. If the client wants different numbers, only `LOW_LEVEL` changes; R14 tests use the working-rule numbers and are marked as such.
- Two volunteers adding stock at the same time: the page must rebuild the desk from the latest saved data before every save, otherwise one addition is lost. We notice by re-loading the screen after two adds.
- Adding a fractional quantity (2.5 kg): refused by R12; the check must run before anything is stored.
- R15 cannot be fully proven in this feature (nothing removes stock yet): the hand-out cases are written in feature 03's tests, and this feature only proves stock never goes below 0 through additions.
- An edit or delete of a wrong entry is NOT in this version (spec §6). The screen must not offer those buttons, so nobody expects them.
