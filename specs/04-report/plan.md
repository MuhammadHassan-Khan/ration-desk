# Plan: Monthly report

- Spec: specs/04-report/spec.md (v2, includes change card 2)

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

Pending client questions (spec §7) are NOT treated as confirmed requirements. CSV columns/filename, who may open the report and whether extra sections appear are still pending; the CSV lives in one function so a client answer changes only that function.

## 1. Approach
`getMonthlyReport(month)` reads the saved families and distributions and sums them for the chosen month: how many distributions (R22), per-area counts with all five areas zero-filled (R23), per-item usage from the recorded packages (R24), and the eligible families with no distribution that month, masked (R25). Nothing new is stored - the report is calculated from what features 01-03 already saved. CSV export is one pure function `reportToCsv(report, month)`; the page turns that string into a download. Tests first: `tests/04-report.test.ts` from the acceptance criteria, then build the functions.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | `getMonthlyReport` and the new exported `reportToCsv`. AGENTS.md §10 must add `reportToCsv` to the name list. |
| tests/04-report.test.ts | new | tests for R22 to R26 |
| app/report/page.tsx | new | month picker, report tables, missed-families list, Download CSV button |
| app/page.tsx | changed (if needed) | link to the report screen |

## 3. Data
No new data. The report is built from the existing desk data:
```
families:    [ { name, cnic, phone, area, members, income, status }, ... ]
distributions: [ { cnic, date, slip, package: { flour, rice, sugar, oil, daal } }, ... ]
```
Example result for month `2026-12`:
```
{ familiesServed: 3,
  byArea: { "Naya Nazimabad": 0, Orangi: 1, Korangi: 0, Lyari: 2, Malir: 0 },
  stockUsed: { flour: 30, rice: 15, sugar: 6, oil: 6, daal: 6 },
  notServed: ["42101-2222222-8"] }
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| getMonthlyReport(month: string) | a month like `2026-12` | `MonthlyReport` (shape already in AGENTS.md §10) | R22, R23, R24, R25 |
| reportToCsv(report, month) | the report and the month | a CSV string, commas and quotes escaped | R26 |
| (unexported) `monthOf(date)` | a date string | the month a distribution belongs to | R22, R24 - same PENDING working rule (calendar month) as feature 03 |

`byArea` and `stockUsed` are built from `AREAS` and `ITEMS`, so every area and every item is always present, even 0. `notServed` holds CNICs in registration order; the screen shows them masked (R9 applies here too).

## 5. Screens
Every screen has a small menu with links to the other pages. **Monthly report** screen: a month picker, then four blocks - total families served; a table with all five areas (0 shown, not hidden); a table with the five items used; and the list of eligible families who did not collect, each shown with name and masked CNIC. A **Download CSV** button saves a file with the same numbers as the screen. No charts, no print, no send (spec §6).

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R22 counts only the chosen month | R22-a, R22-b | tests/04-report.test.ts |
| R23 every area is shown, 0 included, and the areas add up to the total | R23-a, R23-b | tests/04-report.test.ts |
| R24 usage from Small and Large packages, and 0 in an empty month | R24-a, R24-b, R24-c | tests/04-report.test.ts |
| R25 eligible families who missed are listed, collectors are not | R25-a, R25-b | tests/04-report.test.ts |
| R25 review / not-eligible families never appear, empty list says so | R25-c, R25-d | tests/04-report.test.ts |
| R26 the CSV matches the screen and opens in a spreadsheet | R26-a, R26-b | tests/04-report.test.ts |
| R26 hand-out on 30 Nov does not count in December | R26-c | tests/04-report.test.ts |
| CSV safety: names with commas and quotation marks keep the columns | §5 edge case | tests/04-report.test.ts |

## 7. Risks
- Month boundary (30 Nov to 1 Dec) and time zone: months come from the date string, never from the browser clock inside the rules. R26-c covers it; the page passes the month the user picked.
- A refused hand-out appearing in the report: only entries in `distributions` count, and those are only written after a successful hand-out (feature 03).
- Area counts not adding up to the total: both are built from the same distribution list; R23-b asserts it.
- CSV breaking on a family name with a comma or quote (or starting with `=`): escaping lives only in `reportToCsv`, tested directly.
- PENDING client answers: CSV columns and filename, who may open the report, extra sections, past months - all inside `reportToCsv` / one screen choice, marked pending in spec §7 until the client confirms. The current plan follows the brief only: one calendar month, eligible families only, download as CSV.
- Full CNIC leaking into the report list: the screen renders `maskCnic(...)` only, same review point as feature 01.

## 8. Change 2: emergency hand-outs shown separately (spec v2, R32)

### Approach
`MonthlyReport` gains one field: `emergencyServed`, the number of emergency hand-outs in the chosen month. It is calculated the same way as `familiesServed` - from the saved slips of that month - except each slip is checked against the desk's `emergencies` list (change 2 stores one row per emergency with its slip number). Emergency hand-outs stay INSIDE `familiesServed` and `stockUsed`, because those families did collect and that stock did leave the store (R32). `reportToCsv` gains one row right after "Families served": `Emergency hand-outs,<count>`. The report screen shows a line under the total: "X of them were emergency hand-outs" (or "0"), so the count is never hidden.

### Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | `MonthlyReport` gains `emergencyServed`; `getMonthlyReport` counts it; `reportToCsv` gains the emergency row |
| tests/change-2.test.ts | new | tests for R32 |
| app/report/page.tsx | changed | the emergency line under the families-served total |

### Data
No new stored data: the report already reads the slips saved by distribution. The `emergencies` list written by `distribute` (change 2) is the only new store, and it lives in the desk data next to `slips`.

### Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| getMonthlyReport(month) | month like `2026-12` | `MonthlyReport` now includes `emergencyServed` | R32 |
| reportToCsv(report, month, names?) | unchanged inputs | the CSV now includes the emergency row | R32 |

### Test plan (added)
| Test name | Checks criterion | Test file |
|---|---|---|
| R32 emergencies counted separately inside the total | R32-a | tests/change-2.test.ts |
| R32 zero shown, never hidden; CSV row matches | R32-b, R32-c | tests/change-2.test.ts |

### Risks
- Emergency count larger than the total (impossible by construction): `emergencyServed` counts the same slips that make up `familiesServed`, just filtered by the emergencies list, so it can never exceed the total.
- The report page needing to know about emergencies: it only reads `report.emergencyServed` - no new imports, no new screen choices.
- A refused emergency inflating the count: `distribute` appends the emergency row only after every check passes, exactly like the slip.
