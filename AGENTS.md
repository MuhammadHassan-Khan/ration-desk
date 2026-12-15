# AGENTS.md: rules for AI in this project

## 1. About the project
A web app for a welfare desk in Karachi. Volunteers register families and hand out free monthly ration; a supervisor checks difficult cases.

## 2. Tech and folders
- Next.js (App Router) with TypeScript. Tests with Vitest.
- Business rules only in `lib/`. Pages only in `app/`. Tests only in `tests/`.
- One folder per feature in `specs/`, holding its `spec.md`, `plan.md` and `tasks.md`.

## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Check the build: `npm run build`
- In PowerShell, if `npm` is blocked by the execution policy, run `npm.cmd` instead.

## 4. How we work
- Read the feature's spec, plan and tasks first. Do one task, then stop and tell me how to check it.
- Order: files first, then tests, then code. No feature code before its spec, plan and tasks exist.
- Run `npm test` after every task.
- Tick a task in `tasks.md` (`[x]`) only when its "Done when" check passes.
- If a rule is missing or wrong, fix the spec first, then the code.
- Ask before installing a package, deleting a file, or changing `lib/ration-desk.ts`.

## 5. Code rules
- Business rules only in `lib/ration-desk.ts`: no React, no localStorage, no database code there.
- Keep every function name, input and output in section 10. Build the insides only.
- Small functions with clear names. Simple words in any message shown to the user.
- No new libraries without asking.
- Each desk keeps its own data: no global variables.

## 6. Testing rules
- Every acceptance criterion has a test named with its ID, for example "R18-a: ...".
- Write the test first, see it fail, then build.
- Never delete a test, add `.skip` or `.only`, or change an expected answer just to make a test pass.
- If a test looks wrong, check the spec first; fix the spec and explain it in the pull request.
- Never leave a red test behind: all tests green before a task is ticked.

## 7. Git rules
- Never commit to `main`. One branch per feature (for example `feature/01-families`), and everything reaches `main` through a pull request.
- Commit after every task with a short message, for example "Task 2: register checks for name, CNIC and phone".
- Commit in order: spec, then plan and tasks, then tests, then code.
- Before opening a pull request, read your own changes in "Files changed" and fill in the PR template.

## 8. Safety and data
- Made-up names, CNICs and phone numbers only. The repository is public: never use real people's details.
- Never show a full CNIC on screen; always mask it.
- No secrets on GitHub: no `.env.local`, no keys, no passwords. Only the names of settings live in `.env.example`.
- Free plans only, never a credit card.
- Ask before deleting a file or installing a package.

## 9. A task is done when
- `npm test` and `npm run build` both pass.
- The task is ticked in `tasks.md` and committed with a short message.
- No old test broke.

## 10. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.
- New names added by our specs (same file, same rules): `packageFor(members)`, `reportToCsv(report, month, names?)` (`names` is optional: CNIC to family name, used only for the missed-families rows) and `decideFamily(cnic, decision, supervisor, date)` (change 1: `decision` is `"approve"` or `"reject"`, returns `{ ok: true, status }` or `{ ok: false, error }`; a decided family gains `approval: { decision, supervisor, date }`).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
