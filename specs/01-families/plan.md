# Plan: Register families

- Spec: specs/01-families/spec.md (v2, includes change card 1)

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

Pending client questions (spec §7) are NOT treated as confirmed requirements. Where a rule is still pending, we follow the working rule marked in the spec and keep it in ONE place, named below, so the client's answer later changes only that spot.

## 1. Approach
Build the rules as pure functions inside `lib/ration-desk.ts`, keeping every name, input and output from AGENTS.md §10 exactly as they are (we only build the insides). `registerFamily` validates every field first and collects ALL problems into one clear message, so nothing is saved when anything is wrong (R10). Eligibility is one small calculation on income per person. The page (`app/families/page.tsx`) holds the form, keeps data in the browser via `createRationDesk(saved)` / `getData()`, and shows CNICs only through `maskCnic`. Tests first: write `tests/01-families.test.ts` from the acceptance criteria, then build the functions.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | `registerFamily`, `getFamily`, `maskCnic` plus unexported helpers (field checks, status calculation). No new exported names, so AGENTS.md §10 stays as it is. |
| tests/01-families.test.ts | new | tests for R1 to R10 |
| app/families/page.tsx | new | registration form + saved family list (masked CNIC) |
| app/page.tsx | changed | home screen with links to the four screens |

## 3. Data
Stored in the desk data (saved by the page, for example in localStorage):
```
{ families: [
  { name: "Ghulam Abbas", cnic: "42101-1234567-1", phone: "03001234567",
    area: "Lyari", members: 4, income: 32000, status: "eligible" }
] }
```
The full CNIC is stored so the duplicate check (R7) can work, but every screen shows only `maskCnic(cnic)` = `42101-*******-1` (R9).

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| registerFamily(input: FamilyInput) | name, cnic, phone, area, members, income | `{ ok: true, status }` or `{ ok: false, error }` with ALL problems in one message | R1, R2, R3, R4, R5, R6, R7, R8, R10 |
| getFamily(cnic: string) | a CNIC | the family or undefined | R7 (used by the duplicate check) |
| maskCnic(cnic: string) | a CNIC | `42101-*******-1` | R9 |
| (unexported) statusFor(income, members) | two numbers | `eligible` / `review` / `not_eligible` | R8 |
| (unexported) checkFields(input) | the form values | a list of error messages (empty = all good) | R1-R6, R10 |

Working rules still PENDING client answers, kept in one place: area spelling/case handling (inside `checkFields`), income of Rs 0 allowed (inside `checkFields`).

## 5. Screens
Every screen has a small menu with links to the other pages. Home screen with a link to **Register family**. That screen has one form: name of head of family, CNIC, phone, area (a choice list of the five areas, not free text), members, monthly income, and a Save button. On failure the form stays filled and the message lists what to fix (R10). Below the form, the families saved on this device: name, area, members, income, status badge (eligible / review / not eligible) and masked CNIC — never the full number.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R1 head of family name is required | R1-a, R1-b | tests/01-families.test.ts |
| R2 CNIC shapes: one good, three bad | R2-a, R2-b, R2-c, R2-d | tests/01-families.test.ts |
| R3 phone: 11 digits starting 03 | R3-a, R3-b, R3-c | tests/01-families.test.ts |
| R4 only the five areas | R4-a, R4-b | tests/01-families.test.ts |
| R5 members 1 to 20, whole numbers | R5-a, R5-b, R5-c, R5-d, R5-e | tests/01-families.test.ts |
| R6 income is a whole number of rupees | R6-a, R6-b, R6-c | tests/01-families.test.ts |
| R7 the same CNIC cannot be registered twice | R7-a, R7-b | tests/01-families.test.ts |
| R8 eligibility boundaries 8,000 / 12,000 and odd division | R8-a, R8-b, R8-c, R8-d, R8-e, R8-f | tests/01-families.test.ts |
| R9 CNIC is masked on screen | R9-a, R9-b | tests/01-families.test.ts |
| R10 bad input saves nothing and reports every problem | R10-a | tests/01-families.test.ts |

## 7. Risks
- Off-by-one on the eligibility limits (Rs 8,000 and Rs 12,000 must count as the lower band): covered by R8-a and R8-c; the calculation must not round before comparing.
- One message for several problems (R10): the error string joins the messages; R10-a asserts both problems appear.
- A CNIC typed with spaces or a `+92` phone slipping through: R2 and R3 tests use only the exact shapes, and the checks are strict.
- Full CNIC leaking into the family list: the page must render only `maskCnic(...)`. We have no React testing library installed (packages need the client's OK), so this is a code review point plus the R9 pure-function tests.
- PENDING client answers (area spelling, income 0, Urdu names): kept inside `checkFields` only, so a client answer is a one-line change, never a rewrite.

## 8. Change 1: supervisor approval (spec v2, R27-R29)

### Approach
One new desk method, `decideFamily`, does everything: it finds the family, refuses when the status is not "review", refuses when the supervisor's name is empty, and otherwise writes the new status plus an `approval` record (supervisor, date, decision) onto the family in the saved data. Distribution needs no change: it already reads `status`, so an approved family passes R16 and a rejected one is refused. The families page gains a small "Supervisor decision" section: a choice of the families currently in review, a supervisor-name box, and Approve / Reject buttons.

### Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | new `decideFamily` method; `Family` gains an optional `approval` record; AGENTS.md §10 gains `decideFamily(cnic, decision, supervisor, date)` |
| tests/change-1.test.ts | new | tests for R27, R28, R29 |
| app/families/page.tsx | changed | supervisor decision section (review families only) |

### Data
````
{ families: [
  { name: "Ghulam Abbas", cnic: "42101-1234567-1", ..., status: "review" },
  { name: "Aneeq", cnic: "42101-1122334-1", ..., status: "eligible",
    approval: { decision: "approve", supervisor: "Sadia Khan", date: "2026-12-15" } }
] }
````

### Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| decideFamily(cnic, decision, supervisor, date) | CNIC, "approve" or "reject", supervisor name, date like `2026-12-15` | `{ ok: true, status }` or `{ ok: false, error }` | R27, R28, R29 |

### Test plan (added)
| Test name | Checks criterion | Test file |
|---|---|---|
| R27 review families wait for a supervisor | R27-a, R27-b, R27-c | tests/change-1.test.ts |
| R28 approved collects, rejected is refused | R28-a, R28-b, R28-c | tests/change-1.test.ts |
| R29 decision records supervisor and date | R29-a, R29-b | tests/change-1.test.ts |

### Risks
- Deciding a family that is not in review (R28-c): `decideFamily` checks `status === "review"` first.
- Empty supervisor name slipping through (R29-b): the name is trimmed and checked before anything changes.
- Approved family still refused at distribution: covered by R28-a end-to-end through the existing `distribute`.
