# Plan: Distribution day

- Spec: specs/03-distribution/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

Pending client questions (spec §7) are NOT treated as confirmed requirements. Slip number format, "once a month" (calendar month vs rolling 30 days) and the cut-off time are all still pending; each one lives in a single small helper below, so a client answer changes only that helper.

## 1. Approach
`distribute(cnic, date)` does every check BEFORE touching anything: registered? eligible? already collected this month? enough stock for the package? If any check fails it returns a clear message and changes nothing (R19, R20). Only when all checks pass does it reduce the stock, record the distribution and create a slip number. The month and the slip format each come from one unexported helper so the pending client answers are isolated. Tests first: `tests/03-distribution.test.ts` from the acceptance criteria, then build the function.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | `distribute` plus unexported helpers `monthOf(date)` and `nextSlip(...)`. No new exported names, so AGENTS.md §10 stays as it is. |
| tests/03-distribution.test.ts | new | tests for R16 to R21 |
| app/distribute/page.tsx | new | the hand-out screen |

## 3. Data
Added to the same desk data:
```
{ families: [ ... ],
  stock: { flour: 90, rice: 45, sugar: 8, oil: 8, daal: 8 },
  distributions: [
    { cnic: "42101-1234567-1", date: "2026-12-14", slip: "2026-12-14-01",
      package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 } }
  ] }
```
A distribution is only ever appended after every check passed, so this list is the proof of who collected (used by feature 04).

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| distribute(cnic: string, date: string) | CNIC and a date like `2026-12-14` | `{ ok: true, slip, package }` or `{ ok: false, error }` | R16, R17, R18, R19, R20, R21 |
| getStock() | none | current stock (unchanged after a refusal) | R19, R20 |
| packageFor(members: number) | family size | the Small or Large package | R13 (from feature 02) |
| (unexported) `monthOf(date)` | a date string | the month, e.g. `2026-12` | R18 - WORKING RULE (calendar month), PENDING client answer |
| (unexported) `nextSlip(...)` | today's date and the saved data | the next slip number | R21 - WORKING RULE (`2026-12-14-01`), PENDING client answer |

Order of checks, so messages are always clear: not registered (R17) → not eligible / review (R16) → already collected this month (R18) → not enough stock (R19).

## 5. Screens
Every screen has a small menu with links to the other pages. **Distribution day** screen: one box for the CNIC, a date field defaulting to today, and a **Give ration** button. On success the volunteer gets a slip with the slip number, family name, masked CNIC, area, date, package size (Small or Large) and the five amounts. On refusal there is one clear reason (not registered, not eligible, supervisor must check, already collected this month, not enough stock). The current stock table and its low warnings sit beside the form and update after each ration, so the volunteer sees before confirming. No cancel/undo button (spec §6).

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R16 not eligible and review are refused with clear messages | R16-a, R16-b | tests/03-distribution.test.ts |
| R16 an eligible family gets ration | R16-c | tests/03-distribution.test.ts |
| R17 an unregistered CNIC is refused | R17-a | tests/03-distribution.test.ts |
| R18 once a month: second try same month refused, next month allowed | R18-a, R18-b, R18-c | tests/03-distribution.test.ts |
| R19 Small and Large packages are handed out exactly | R19-a, R19-b | tests/03-distribution.test.ts |
| R19 not enough flour refuses everything | R19-c | tests/03-distribution.test.ts |
| R19 one short item refuses the whole hand-out and leaves other stock alone | R19-d | tests/03-distribution.test.ts |
| R19 exactly enough stock succeeds and lands on 0 | R19-e | tests/03-distribution.test.ts |
| R20 a hand-out reduces stock by the package amounts | R20-a | tests/03-distribution.test.ts |
| R20 a refused hand-out changes nothing | R20-b | tests/03-distribution.test.ts |
| R21 every hand-out gets a slip, and two slips differ | R21-a, R21-b | tests/03-distribution.test.ts |
| R15/R19 stock never goes below 0, even when a package exactly empties an item | R15-a, R15-b | tests/03-distribution.test.ts |

## 7. Risks
- Double press of the button: the first call appends the distribution, so the second is refused by R18. Proven by a test that calls `distribute` twice with the same CNIC.
- A refusal that still changed stock: all checks run before any change, and R19-c, R19-d and R20-b assert every stock number after a refusal.
- Slip numbers repeating after a restart: the slip counter lives in the saved data, not in a page variable. Noted for manual check: reload the browser and hand out again.
- Month boundary and time zone: `date` is a plain `YYYY-MM-DD` string from the page, never `Date.now()` inside the rules. PENDING client answer: calendar month vs rolling 30 days and the daily cut-off - only `monthOf` changes.
- Slip format is PENDING the client: only `nextSlip` changes; uniqueness (R21-b) must still hold after any format change.
- Two volunteers on two screens at the same time: not solved in this version (pending question in spec §7). We notice if a slip number or a stock number ever looks wrong after two tabs are used; the safe workaround is one desk at a time.
- A "review" family becoming eligible mid-month depends on a pending client answer about editing families; if the client allows it later, nothing here blocks it (the family simply has no distribution recorded).
