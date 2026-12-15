# Tasks: Monthly report

- Plan: specs/04-report/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.
> CSV columns, filename and who may open the report are PENDING client answers (spec §7): keep them inside `reportToCsv` / one screen choice, never as confirmed rules.

- [x] 1 (R22, R23): Write tests for the month total and the area table (all five areas, 0 included, areas add up to the total) | Files: tests/04-report.test.ts | Done when: the tests run and fail
- [x] 2 (R22, R23): Build `getMonthlyReport` totals and `byArea` | Files: lib/ration-desk.ts | Done when: task 1 tests pass
- [x] 3 (R24): Write tests for item usage (Small and Large packages, empty month is 0) | Files: tests/04-report.test.ts | Done when: the tests run and fail
- [x] 4 (R24): Build `stockUsed` in `getMonthlyReport` | Files: lib/ration-desk.ts | Done when: task 3 tests pass
- [x] 5 (R25): Write tests for the missed-families list (missed listed, collected not listed, review/not-eligible never listed, empty list) | Files: tests/04-report.test.ts | Done when: the tests run and fail
- [x] 6 (R25): Build `notServed` (eligible families only, registration order, masked on screen) | Files: lib/ration-desk.ts | Done when: task 5 tests pass
- [x] 7 (R26): Write tests for the CSV (matches the screen, opens in a spreadsheet, 30 Nov stays in Nov, commas and quotes in names) | Files: tests/04-report.test.ts | Done when: the tests run and fail
- [x] 8 (R26): Build `reportToCsv` and add the name to AGENTS.md section 10 (already listed there) | Files: lib/ration-desk.ts | Done when: task 7 tests pass
- [x] 9 (R22-R26): Build the report screen (month chooser, four blocks, masked CNICs, Download CSV button) | Files: app/report/page.tsx, app/page.tsx | Done when: the numbers match the hand-outs, all five areas and items are visible, the CSV downloads with the same numbers, and no full CNIC appears
- [x] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green

## Change 2: emergency hand-outs shown separately (client change card, 2026-12-15)

- [ ] C2-3 (R32): Write tests for the emergency count (1 regular + 1 emergency shows 2 served and 1 emergency, a month with none shows 0, the CSV has the emergency row with the same numbers) | Files: tests/change-2.test.ts | Done when: the tests run and fail
- [ ] C2-4 (R32): Build `emergencyServed` in `getMonthlyReport` and the emergency row in `reportToCsv` | Files: lib/ration-desk.ts | Done when: task C2-3 tests pass and all old tests stay green
- [ ] C2-6 (R32): Build the emergency line on the report screen | Files: app/report/page.tsx | Done when: by hand - the line under the total shows how many were emergencies, shows 0 when there are none, and the CSV download contains the same number
- [ ] C2-Last: run `npm test` and `npm run build` | Done when: both are green
