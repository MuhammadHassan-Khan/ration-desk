# Spec: Register families

- Feature: 01 Families
- Status: Checked

> A spec says WHAT and WHY. No code, file names or libraries.

## 1. Goal
The desk registers families on paper and on WhatsApp, so the same family can be registered twice and nobody can tell who needs help. Volunteers need a quick, safe way to register a family once, with the eligibility decision made automatically from income per person.

## 2. User stories
- As a volunteer, I want to register a family with one clear form, so that the family is recorded once and correctly.
- As a volunteer, I want the app to decide eligible / review / not eligible for me, so that I do not have to calculate income per person by hand.
- As a supervisor, I want families in "review" flagged, so that I know which cases I must check.
- As a volunteer, I want the CNIC hidden on screen, so that we do not leak personal details to people looking over the desk.

## 3. Rules
- R1: A family cannot be registered without the name of the head of the family.
- R2: The CNIC must be written in the exact shape 42101-1234567-1: 5 digits, dash, 7 digits, dash, 1 digit.
- R3: The phone number must be exactly 11 digits and start with 03, like 03001234567.
- R4: The area must be one of five choices only: Naya Nazimabad, Orangi, Korangi, Lyari, Malir.
- R5: The number of family members must be a whole number from 1 to 20.
- R6: The monthly income of the whole family must be a whole number of rupees.
- R7: The same CNIC can never be registered twice.
- R8: Eligibility is decided by income per person (income divided by members):
  - up to and including Rs 8,000: **eligible**
  - more than Rs 8,000 up to and including Rs 12,000: **review** (supervisor must check, no ration yet)
  - more than Rs 12,000: **not eligible**
- R9: The full CNIC is never shown on screen. It is displayed as 42101-\*\*\*\*\*\*\*-1 (first 5 digits, stars, last digit).
- R10: If anything is wrong, nothing is saved and one clear message tells the user what to fix.

## 4. Acceptance criteria
- R1-a: Given the head-of-family name box is empty, when the volunteer saves, then nothing is saved and the message asks for the name of the head of the family.
- R1-b: Given the name "Ghulam Abbas" is entered with all other fields valid, when the volunteer saves, then the family is saved.
- R2-a: Given the CNIC 42101-1234567-1, when it is checked, then it is accepted.
- R2-b: Given the CNIC 42101-1234567 (last part missing), when it is checked, then it is refused with a CNIC format message.
- R2-c: Given the CNIC 4210123456789 (no dashes), when it is checked, then it is refused.
- R2-d: Given the CNIC 4210-1234567-12 (wrong group lengths), when it is checked, then it is refused.
- R3-a: Given the phone 03001234567, when it is checked, then it is accepted.
- R3-b: Given the phone 0300123456 (10 digits), when it is checked, then it is refused.
- R3-c: Given the phone 02001234567 (11 digits but not starting with 03), when it is checked, then it is refused.
- R4-a: Given the area "Lyari", when it is checked, then it is accepted.
- R4-b: Given the area "Saddar" (not on the list), when it is checked, then it is refused with a message listing the five allowed areas.
- R5-a: Given 4 members, when it is checked, then it is accepted.
- R5-b: Given 20 members, when it is checked, then it is accepted.
- R5-c: Given 21 members, when it is checked, then it is refused.
- R5-d: Given 0 members, when it is checked, then it is refused.
- R5-e: Given 2.5 members, when it is checked, then it is refused.
- R6-a: Given a monthly income of Rs 40,000, when it is checked, then it is accepted.
- R6-b: Given a monthly income of Rs -500, when it is checked, then it is refused.
- R6-c: Given a monthly income of Rs 40,000.50, when it is checked, then it is refused.
- R7-a: Given 42101-1234567-1 is already registered, when a volunteer saves it again, then nothing is saved and the message says this CNIC is already registered.
- R7-b: Given two different CNICs with otherwise identical details, when both are saved, then both are saved.
- R8-a: Given income Rs 32,000 and 4 members (Rs 8,000 per person), when eligibility is calculated, then the family is **eligible**.
- R8-b: Given income Rs 40,000 and 4 members (Rs 10,000 per person), when eligibility is calculated, then the family is **review**.
- R8-c: Given income Rs 48,000 and 4 members (Rs 12,000 per person), when eligibility is calculated, then the family is **review** (the Rs 12,000 limit counts as review, not not-eligible).
- R8-d: Given income Rs 52,000 and 4 members (Rs 13,000 per person), when eligibility is calculated, then the family is **not eligible**.
- R8-e: Given income Rs 33,000 and 4 members (Rs 8,250 per person, not a round number), when eligibility is calculated, then the family is **review**.
- R8-f: Given income Rs 0 and 1 member (Rs 0 per person), when eligibility is calculated, then the family is **eligible**.
- R9-a: Given a family with CNIC 42101-1234567-1, when the family is shown on screen, then the screen shows 42101-\*\*\*\*\*\*\*-1 and never the full number.
- R9-b: Given any list of families on screen, when the page is inspected, then no full CNIC appears anywhere on the screen.
- R10-a: Given the name box is empty and the phone is 123, when the volunteer saves, then nothing is saved and the message tells the user about both problems.

## 5. Edge cases
- CNIC typed with spaces (42101 1234567 1): refused, only the exact shape with dashes is accepted.
- Phone typed with +92 prefix: refused, only 03... 11-digit numbers are accepted.
- Name that is only spaces: treated as empty, refused.
- The volunteer presses save twice quickly with the same CNIC: the first save wins, the second is refused by R7.
- A family in "review" cannot collect ration until a supervisor handles it (see 03 Distribution day).
- A family whose income puts it in "not eligible": it is still saved and shown, it is just refused at distribution.

## 6. Not included
- Deleting or editing families
- SMS or WhatsApp messages
- Printing
- Photos or proof documents for a family
- Recording which volunteer registered the family
- A supervisor approving or rejecting a "review" family

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Can the monthly income be Rs 0 (a family with no income at all)? | Pending - ask in client meeting. Working rule: 0 is allowed and is eligible. |
| Does the area name accept different spellings or small letters (e.g. "lyari")? | Pending - ask in client meeting. Working rule: only the five names exactly as written. |
| Can the head-of-family name be written in Urdu? | Pending - ask in client meeting. |
| After a supervisor checks a "review" family, how does it become eligible? Editing families is not included in this version. | Pending - ask in client meeting. |
| Should we keep the full CNIC in the system for the duplicate check even though it is never shown? | Pending - ask in client meeting. Working rule: yes, store it, never display it. |
| What should happen when a family's details are wrong after saving (since editing is not included)? | Pending - ask in client meeting. |

## 8. Change log
- v1 (2026-12-14): first version
