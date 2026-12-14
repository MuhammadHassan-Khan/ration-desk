# Spec: Keep stock

- Feature: 02 Stock
- Status: Checked

> A spec says WHAT and WHY. No code, file names or libraries.

## 1. Goal
Stock currently runs out without warning because it lives in nobody's head. Volunteers need to see what is in the store, add stock when it arrives, and get a warning before an item runs low, so distribution day never starts with an empty shelf.

## 2. User stories
- As a volunteer, I want to see the current stock of all five items on one screen, so that I know what we can give out today.
- As a volunteer, I want to add stock when a delivery arrives, so that the numbers stay true.
- As a volunteer, I want a warning when an item is running low, so that we can ask for more before we run out.

## 3. Rules
- R11: We track exactly 5 items: flour (kg), rice (kg), sugar (kg), oil (litres), daal (kg). Every item starts at 0.
- R12: Volunteers add stock when it arrives. The quantity added must be a whole number greater than 0.
- R13: Each family gets a package based on its size:
  - Small (1 to 4 members): flour 10, rice 5, sugar 2, oil 2, daal 2
  - Large (5 or more members): flour 20, rice 10, sugar 4, oil 4, daal 4
- R14: A warning is shown when an item is running low.
- R15: Stock can never go below 0.

## 4. Acceptance criteria
- R11-a: Given a brand-new system, when the stock screen opens, then flour 0, rice 0, sugar 0, oil 0 and daal 0 are shown.
- R11-b: Given the five items, when the stock screen opens, then no sixth item appears.
- R12-a: Given flour is 0 kg, when a volunteer adds 50, then flour shows 50 kg.
- R12-b: Given flour is 10 kg, when a volunteer adds 30, then flour shows 40 kg.
- R12-c: Given flour is 10 kg, when a volunteer adds 0, then nothing changes and a clear message is shown.
- R12-d: Given flour is 10 kg, when a volunteer adds -5, then nothing changes and a clear message is shown.
- R12-e: Given flour is 10 kg, when a volunteer adds 2.5, then nothing changes and a clear message is shown.
- R13-a: Given a family with 4 members, when the package is looked up, then it is Small: flour 10, rice 5, sugar 2, oil 2, daal 2.
- R13-b: Given a family with 5 members, when the package is looked up, then it is Large: flour 20, rice 10, sugar 4, oil 4, daal 4.
- R13-c: Given a family with 1 member, when the package is looked up, then it is Small.
- R13-d: Given a family with 20 members, when the package is looked up, then it is Large.
- R14-a: Given flour is 9 kg (below the 10 kg a Small package needs), when the stock screen opens, then a warning shows that flour is running low.
- R14-b: Given flour is 10 kg (exactly what a Small package needs), when the stock screen opens, then no warning shows for flour.
- R14-c: Given oil is 1 litre (below the 2 litres a Small package needs), when the stock screen opens, then a warning shows that oil is running low.
- R15-a: Given flour is 10 kg and a Small package (10 kg) is handed out, when the stock updates, then flour shows 0 kg, never a negative number.
- R15-b: Given rice is 8 kg and a Large package needs 10 kg, when the hand-out is attempted, then nothing changes and rice stays at 8 kg.

## 5. Edge cases
- Adding a quantity of 0, a negative number, or a fraction: refused, stock unchanged.
- An item name other than the five on the list: refused (there is no sixth item).
- Stock exactly at the low level (10 flour, 5 rice, 2 sugar, 2 oil, 2 daal): not low, no warning. The warning is only when the amount is strictly below that level.
- Two volunteers adding stock at the same moment: the result must be the total of both additions, never a lost update.
- Distribution removing the last kilo: stock lands on exactly 0 and still counts as "not low" only if 0 is at or above the warning level - 0 is always below it, so a warning shows.
- The warning must not stop a volunteer from adding stock or handing out ration; it is a warning only.

## 6. Not included
- Editing or deleting a stock entry (a wrong entry cannot be undone in this version)
- A history of who added what and when
- Quantities that are not whole numbers (e.g. 2.5 kg)
- Ordering from suppliers or tracking money
- Any item beyond the five listed

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What exactly counts as "running low"? | Pending - ask in client meeting. Working rule: less than one Small package (flour 10, rice 5, sugar 2, oil 2, daal 2). |
| Should each stock addition record the date and the volunteer's name? | Pending - ask in client meeting. |
| If a volunteer adds 50 instead of 15 by mistake, what should we do, since editing is not included? | Pending - ask in client meeting. |
| Should the warning show only on the stock screen, or also on the distribution screen? | Pending - ask in client meeting. |

## 8. Change log
- v1 (2026-12-14): first version
