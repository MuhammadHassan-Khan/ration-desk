# Tasks: Keep stock

- Plan: specs/02-stock/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.
> The "running low" level is a PENDING client answer (spec §7): build it as the single `LOW_LEVEL` working rule, not as a confirmed rule.

- [x] 1 (R11, R12): Write tests for stock starting at 0, only five items, and adding stock (good number, 0, negative, fraction, unknown item) | Files: tests/02-stock.test.ts | Done when: the tests run and fail
- [x] 2 (R11, R12): Build `addStock` and `getStock` in the desk data | Files: lib/ration-desk.ts | Done when: task 1 tests pass
- [x] 3 (R13): Write tests for `packageFor` (1, 4, 5, 20 members) | Files: tests/02-stock.test.ts | Done when: the tests run and fail
- [ ] 4 (R13): Build `packageFor` and add the name to AGENTS.md section 10 (already listed there) | Files: lib/ration-desk.ts | Done when: task 3 tests pass
- [ ] 5 (R14): Write tests for the low-stock warning (below the level warns, exactly at the level does not) | Files: tests/02-stock.test.ts | Done when: the tests run and fail
- [ ] 6 (R14): Build `getLowStockItems` with the `LOW_LEVEL` working rule | Files: lib/ration-desk.ts | Done when: task 5 tests pass
- [ ] 7 (R11-R15): Build the stock screen with the add form and the warnings | Files: app/stock/page.tsx | Done when: all five items show, a valid add updates the number, a bad add changes nothing and explains why, low rows are marked, and data stays after refresh
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
