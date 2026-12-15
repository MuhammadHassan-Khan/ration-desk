# Spec: Distribution day

- Feature: 03 Distribution day
- Status: Checked

> A spec says WHAT and WHY. No code, file names or libraries.

## 1. Goal
On distribution day the desk hands out ration quickly and fairly. Some families were collecting twice and nobody could prove what was given. Volunteers need one screen where they enter a CNIC, get a yes or no with a clear reason, and the stock goes down exactly once per family per month.

## 2. User stories
- As a volunteer, I want to enter a CNIC and be told immediately whether this family gets ration today and why, so that the queue keeps moving.
- As a supervisor, I want review and not-eligible families refused automatically, so that nobody gets ration they should not get.
- As a volunteer, I want the stock to go down by the right package and nothing else, so that the next family is not refused for no reason.
- As a volunteer, I want a slip number for every hand-out, so that we can prove later who collected what.
- As a supervisor, I want to approve an emergency hand-out with a reason, so that a family in a real emergency is not turned away just because it is the same month.

## 3. Rules
- R16: Only eligible families get ration. Families in "review" and "not eligible" are refused with a clear message.
- R17: A CNIC that is not registered is refused.
- R18: A family gets ration only once a month.
- R19: The family gets the package for its size (Small for 1-4 members, Large for 5 or more). If any item in that package is not enough in stock, the whole hand-out is refused and nothing changes.
- R20: Giving ration reduces the stock by exactly the package amounts.
- R21: Every ration handed out gets a slip number.

### Change 2: emergency ration approval (client change card, 2026-12-15)
- R30: The once-a-month rule (R18) has an emergency exception: when a supervisor approves an emergency, giving the supervisor's name and a reason, the same family may receive ration again in the same month. Every other check still applies - the family must be registered, it must be eligible, and the stock must be enough. Without a supervisor's name or without a reason, the emergency is refused and nothing changes.
- R31: Every emergency hand-out records the reason, the supervisor who approved it and the date, and gets its own slip number that never repeats.

## 4. Acceptance criteria
- R16-a: Given a family with income Rs 52,000 and 4 members (Rs 13,000 per person, not eligible), when its CNIC is entered, then ration is refused with a message saying the family is not eligible.
- R16-b: Given a family with income Rs 40,000 and 4 members (Rs 10,000 per person, review), when its CNIC is entered, then ration is refused with a message saying a supervisor must check the case first.
- R16-c: Given a family with income Rs 32,000 and 4 members (Rs 8,000 per person, eligible), when its CNIC is entered and stock is enough, then ration is handed out.
- R17-a: Given the CNIC 42101-9999999-9 is not registered anywhere, when it is entered, then ration is refused with a message that this CNIC is not registered.
- R18-a: Given a family already collected ration on 2026-12-05, when the same CNIC is entered on 2026-12-12, then ration is refused with a message that this family already collected this month.
- R18-b: Given a family collected ration on 2026-11-28, when the same CNIC is entered on 2026-12-03, then ration is handed out (a new month).
- R18-c: Given a family has not collected this month, when its CNIC is entered, then ration is handed out.
- R19-a: Given a family of 4 members (Small package) and stock flour 100, rice 50, sugar 10, oil 10, daal 10, when ration is handed out, then the family gets flour 10, rice 5, sugar 2, oil 2, daal 2.
- R19-b: Given a family of 6 members (Large package) and stock flour 100, rice 50, sugar 10, oil 10, daal 10, when ration is handed out, then the family gets flour 20, rice 10, sugar 4, oil 4, daal 4.
- R19-c: Given flour is 9 kg and a Small package needs 10 kg, when ration is handed out, then it is refused, no slip is given, and every stock number stays exactly as it was.
- R19-d: Given rice is 8 kg while flour, sugar, oil and daal are plenty, when a Large package (needs rice 10) is handed out, then it is refused and flour is NOT reduced.
- R19-e: Given flour is exactly 10 kg and a Small package is handed out, when the stock updates, then flour shows 0 kg and the hand-out succeeds (exactly enough counts as enough).
- R20-a: Given flour is 100 kg and a Small package is handed out, when the stock updates, then flour shows 90 kg.
- R20-b: Given a refused hand-out (stock too low), when the stock is checked afterwards, then every item is unchanged.
- R21-a: Given no ration has been handed out yet today, when the first ration is handed out, then a slip number is created and shown to the volunteer.
- R21-b: Given two ration hand-outs in the same day, when both slips are checked, then the two slip numbers are different.
- R30-a: Given a family that already collected this month, when a supervisor approves an emergency with a name and a reason, then ration is handed out again.
- R30-b: Given an emergency with an empty supervisor name or an empty reason, when the volunteer tries, then it is refused with a clear message and nothing changes (stock, slips and the collected record stay as they were).
- R30-c: Given an emergency for an unregistered CNIC, or a family that is not eligible, or stock that is not enough, when the volunteer tries, then it is refused by the normal check - the emergency changes nothing about R16, R17 or R19.
- R30-d: Given an emergency hand-out succeeds, when the stock is checked afterwards, then it went down by exactly the package, like any regular hand-out.
- R31-a: Given an emergency hand-out, when the record is looked up, then the reason, the supervisor's name and the date are stored.
- R31-b: Given a family collected with slip 2026-12-14-01 and then an emergency succeeds the same day, when both slips are checked, then they are different numbers.
- R31-c: Given an emergency attempt that was refused, when the slip list is checked afterwards, then no new slip was created.

## 5. Edge cases
- The volunteer presses the hand-out button twice quickly for the same CNIC: the first succeeds, the second is refused by R18.
- Stock is exactly equal to the package: allowed, stock ends at 0.
- A refused attempt (not eligible, unknown CNIC, already collected, not enough stock) must leave the stock and the slip numbers untouched.
- A family registered on the last day of the month collects, then tries again on the first day of the next month: allowed.
- A family that is "review" and later becomes eligible mid-month (if the client allows it): it has not collected yet, so it may collect once in that month.
- A CNIC typed in the wrong format on this screen: refused as not registered, with a clear message (the format rules from 01 Families still apply).
- Slip numbers must never repeat, even across days or if the app restarts.
- An emergency never bypasses registration, eligibility or stock: it only steps over R18 (once a month).
- An emergency for a "review" family is still refused (R16): the supervisor must first approve the family under change 1.
- Two emergencies for the same family in the same month are allowed only if each has a supervisor name and a reason; the second one is still checked against the stock.

## 6. Not included
- Printing the slip
- SMS or WhatsApp confirmation to the family
- Cancelling or undoing a hand-out once given
- Supervisor approval flow for "review" families
- Handing out part of a package (it is all or nothing)
- Recording which volunteer handed out the ration

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What should the slip number look like (e.g. sequential 1, 2, 3 or date-based like 20261214-01)? | Pending - ask in client meeting. |
| Does "once a month" mean the calendar month (1st to last day), or a rolling 30 days? | Pending - ask in client meeting. Working rule: calendar month. Change card 2 (2026-12-15) adds an emergency exception to this rule (R30), but does not answer calendar vs rolling. |
| What time of day is the cut-off between two months (the app runs late at night)? | Pending - ask in client meeting. |
| What happens to a "review" family after the supervisor checks it - can it collect the same month? | Pending - ask in client meeting (editing families is not included in this version). |
| Should the screen show how much stock is left before the volunteer confirms? | Pending - ask in client meeting. |
| Can two volunteers hand out ration from two screens at the same time? | Pending - ask in client meeting. |

## 8. Change log
- v1 (2026-12-14): first version
- v2 (2026-12-15): client change card 2 - emergency ration approval: an exception to R18 with supervisor name and reason, recorded with its own slip (R30, R31). The calendar-month question stays pending.
