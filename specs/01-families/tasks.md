# Tasks: Register families

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.
> Pending client questions (spec §7) stay as the working rules marked in the plan - never treat them as confirmed.

- [x] 1 (R1-R6, R10): Write tests for the field checks (name, CNIC, phone, area, members, income, one message with every problem) | Files: tests/01-families.test.ts | Done when: the tests run and fail
- [x] 2 (R1-R6, R10): Build the desk shell `createRationDesk` with the field checks, saving nothing when anything is wrong | Files: lib/ration-desk.ts | Done when: task 1 tests pass
- [x] 3 (R7): Write tests for the duplicate CNIC | Files: tests/01-families.test.ts | Done when: the tests run and fail
- [x] 4 (R7): Build the duplicate CNIC check in `registerFamily` | Files: lib/ration-desk.ts | Done when: task 3 tests pass
- [x] 5 (R8): Write tests for eligibility (8,000 / 12,000 limits, odd division, income 0) | Files: tests/01-families.test.ts | Done when: the tests run and fail
- [x] 6 (R8): Build the income-per-person calculation | Files: lib/ration-desk.ts | Done when: task 5 tests pass
- [ ] 7 (R9): Write tests for `maskCnic` | Files: tests/01-families.test.ts | Done when: the tests run and fail
- [ ] 8 (R9): Build `maskCnic` | Files: lib/ration-desk.ts | Done when: task 7 tests pass
- [ ] 9 (R1-R10): Build the register screen with the family list and browser save | Files: app/families/page.tsx, app/page.tsx | Done when: a good family saves and appears, a bad form saves nothing and shows every problem, the list shows only masked CNICs, and data stays after refresh
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
