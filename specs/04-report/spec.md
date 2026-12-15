# Spec: Monthly report

- Feature: 04 Monthly report
- Status: Checked

> A spec says WHAT and WHY. No code, file names or libraries.

## 1. Goal
At the end of the month nobody knows how many families we helped. The supervisor needs one report per month showing how many families got ration, which areas they came from, how much stock was used, and which eligible families were missed - and a way to download it to keep or share.

## 2. User stories
- As a supervisor, I want the number of families helped in a month, so that I can report our work.
- As a supervisor, I want the breakdown by area, so that I can see which neighbourhoods we are reaching.
- As a supervisor, I want to know how much of each item was used, so that I can plan the next month's stock.
- As a supervisor, I want the list of eligible families who did NOT collect, so that volunteers can follow them up.
- As a supervisor, I want to download the report as a CSV file, so that I can open it in Excel and send it on.

## 3. Rules
- R22: The report shows how many families got ration in a chosen month.
- R23: The report shows how many families got ration in each area, and every one of the five areas is shown even when its number is 0.
- R24: The report shows how much of each of the five items was used in that month.
- R25: The report shows which eligible families did not get ration in that month.
- R26: The report can be downloaded as a CSV file.

### Change 2: emergency hand-outs shown separately (client change card, 2026-12-15)
- R32: The monthly report shows emergency hand-outs separately from the regular ones: a count of its own, on the screen and in the CSV. Emergency hand-outs are still included in the families-served total and in the stock used, because those families did collect and that stock did leave the store.

## 4. Acceptance criteria
- R22-a: Given 3 ration hand-outs happened in December 2026 and 2 in November 2026, when the December report is opened, then it shows 3.
- R22-b: Given no ration was handed out in a month, when that month's report is opened, then it shows 0 families.
- R23-a: Given 2 hand-outs in Lyari and 1 in Orangi in the month, when the report is opened, then Naya Nazimabad 0, Orangi 1, Korangi 0, Lyari 2, Malir 0 are all shown.
- R23-b: Given the area counts of a month, when they are added up, then they equal the total number of families from R22.
- R24-a: Given 2 Small packages were handed out in the month, when the item usage is shown, then flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres, daal 4 kg.
- R24-b: Given 1 Small and 1 Large package were handed out in the month, when the item usage is shown, then flour 30 kg, rice 15 kg, sugar 6 kg, oil 6 litres, daal 6 kg.
- R24-c: Given no ration was handed out in the month, when the item usage is shown, then all five items show 0.
- R25-a: Given an eligible family that did not collect in that month, when the report is opened, then that family is on the list.
- R25-b: Given an eligible family that did collect in that month, when the report is opened, then that family is NOT on the list.
- R25-c: Given a "review" family and a "not eligible" family that did not collect, when the report is opened, then neither is on the list (only eligible families are listed).
- R25-d: Given every eligible family collected in the month, when the report is opened, then the list is empty and the report says so clearly.
- R26-a: Given the December 2026 report is on screen, when the supervisor downloads the CSV, then a file is saved containing the same numbers as the screen.
- R26-b: Given the downloaded CSV file, when it is opened in a spreadsheet, then the columns line up and the five areas and five items are readable rows.
- R26-c: Given a hand-out on 2026-11-30 and another on 2026-12-01, when the December report is opened, then only the 2026-12-01 hand-out counts.
- R32-a: Given 1 regular and 1 emergency hand-out in the month, when the report is opened, then it shows 2 families served and shows 1 emergency hand-out separately.
- R32-b: Given a month with no emergency hand-outs, when the report is opened, then the emergency count is shown as 0 (not hidden).
- R32-c: Given a month with an emergency hand-out, when the CSV is downloaded, then it contains the emergency count as its own row, next to the same numbers as the screen.

## 5. Edge cases
- A month with zero activity: the report shows 0 everywhere and empty lists, it does not fail or show nothing at all.
- A family registered mid-month who was eligible but never came: appears in the R25 list.
- A family that appears in the R25 list for two months in a row: appears in both reports.
- Family names containing a comma or quotation mark: the CSV must still open with the correct columns.
- Area counts must always add up to the total, even when some areas are 0.
- A family that collected on the last day of the month counts in that month, not the next one.
- An emergency hand-out counts in the month of its date, exactly like a regular one, and appears in the emergency count of that month only.
- The emergency count never exceeds the families-served total (emergencies are a part of the total, not extra families).
- The report must only use hand-outs that actually succeeded (refused attempts never appear).

## 6. Not included
- Charts or graphs
- Printing or PDF export
- Sending the report by SMS, WhatsApp or email
- Comparing one month with another
- Editing or correcting the numbers
- Reports for any period other than one calendar month

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Is a "month" the calendar month (1st to last day)? | Pending - ask in client meeting. Working rule: calendar month. |
| Should the report list the names of the families who missed, or only the count? | Pending - ask in client meeting. Working rule: show the list with masked CNIC. |
| Which columns should the CSV file have, and what should the file be called? | Pending - ask in client meeting. |
| Should the report also include "review" and "not eligible" families in a separate section? | Pending - ask in client meeting. Working rule: no, only eligible families per the brief. |
| Who is allowed to open the report - every volunteer, or only the supervisor? | Pending - ask in client meeting. |
| Should the report be available for past months as well as the current one? | Pending - ask in client meeting. Working rule: yes, any past month. |

## 8. Change log
- v1 (2026-12-14): first version
- v2 (2026-12-15): client change card 2 - emergency hand-outs are shown separately in the report and the CSV (R32); they stay inside the families-served total and the stock used.
