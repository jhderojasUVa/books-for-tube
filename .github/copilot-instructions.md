# Repository instructions

This repository is intended to host a GitHub-published Next.js application.

Default to a modern Next.js + React implementation. Prefer the App Router and TypeScript unless the existing repository state or an explicit user request requires otherwise.

Treat work as slices planned by the repository chat modes:

1. `planner` clarifies scope, classifies the work, and produces a handoff for implementation and validation.
2. `nextjs-coder` implements the code in Next.js and React using existing project conventions.
3. `tester` creates and validates tests according to the plan.
4. `reviewer-release` performs a final review and only commits/publishes when the result is ready.

Use this default test strategy unless the user asks for a different one:

- Backend, server, API, data, auth, business logic, and integration-heavy work uses **TDD**. Start from failing tests or contracts, then implement until the tests pass.
- Frontend, UI, UX, flows, pages, components, and interaction-heavy work uses **BDD**. Start from user-facing acceptance criteria and scenarios, then implement the UI and coverage around those behaviors.
- Mixed work should split the task so backend portions use TDD and frontend portions use BDD.

Prefer small, reviewable increments. Keep plans explicit about touched files, acceptance criteria, and validation commands. Do not commit or publish partial work.
