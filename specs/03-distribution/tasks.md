# Tasks: Distribution day

- Plan: specs/03-distribution/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.
> Slip format and "once a month" are PENDING client answers (spec §7): build them as the working rules in `nextSlip` and `monthOf`, never as confirmed rules.

- [x] 1 (R16, R17): Write tests for the refusals (not eligible, review, unregistered CNIC) and for an eligible family passing | Files: tests/03-distribution.test.ts | Done when: the tests run and fail
- [x] 2 (R16, R17): Build the registration and status checks in `distribute` | Files: lib/ration-desk.ts | Done when: task 1 tests pass
- [x] 3 (R18): Write tests for once a month (same month refused, next month allowed) | Files: tests/03-distribution.test.ts | Done when: the tests run and fail
- [x] 4 (R18): Build `monthOf` and the already-collected-this-month check | Files: lib/ration-desk.ts | Done when: task 3 tests pass
- [x] 5 (R19, R20): Write tests for the packages, the all-or-nothing refusal and stock staying unchanged after a refusal | Files: tests/03-distribution.test.ts | Done when: the tests run and fail
- [x] 6 (R19, R20): Build the stock check and the stock reduction (checks first, changes only when everything passes) | Files: lib/ration-desk.ts | Done when: task 5 tests pass
- [x] 7 (R21): Write tests for slip numbers (one per hand-out, two slips differ) | Files: tests/03-distribution.test.ts | Done when: the tests run and fail
- [x] 8 (R21): Build `nextSlip` and store the counter in the saved data | Files: lib/ration-desk.ts | Done when: task 7 tests pass
- [x] 9 (R16-R21): Build the distribution screen (CNIC box, Give ration button, success with slip and package, refusal with one clear reason, stock table with warnings) | Files: app/distribute/page.tsx | Done when: an eligible family gets ration and stock drops, every refusal shows its reason and changes nothing, and a double press gives only one ration
- [x] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green

## Change 2: emergency ration approval (client change card, 2026-12-15)

- [ ] C2-1 (R30, R31): Write tests for the emergency exception (emergency with name and reason passes once-a-month, empty name or reason refused, unregistered/not-eligible/low-stock still refused, stock drops like a regular hand-out, reason/supervisor/date recorded, fresh slip number, refused emergency writes no slip) | Files: tests/change-2.test.ts | Done when: the tests run and fail
- [ ] C2-2 (R30, R31): Build the optional `emergency` input on `distribute` with the `emergencies` record, and add the input to AGENTS.md section 10 | Files: lib/ration-desk.ts, AGENTS.md | Done when: task C2-1 tests pass and all old tests stay green
- [ ] C2-5 (R30, R31): Build the emergency tick box on the distribution screen (shows supervisor name + reason boxes, refuses with a clear message when they are empty) | Files: app/distribute/page.tsx | Done when: by hand - a family that already collected this month gets a second ration only with supervisor name and reason filled in, an empty box changes nothing and explains why, and stock drops by exactly the package
- [ ] C2-Last: run `npm test` and `npm run build` | Done when: both are green
