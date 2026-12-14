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
- [ ] 8 (R21): Build `nextSlip` and store the counter in the saved data | Files: lib/ration-desk.ts | Done when: task 7 tests pass
- [ ] 9 (R16-R21): Build the distribution screen (CNIC box, Give ration button, success with slip and package, refusal with one clear reason, stock table with warnings) | Files: app/distribute/page.tsx | Done when: an eligible family gets ration and stock drops, every refusal shows its reason and changes nothing, and a double press gives only one ration
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
