# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Build React 19 pages in `octofit-tracker/frontend/src` that use the shared API client in `src/api/client.ts`, React Router, Bootstrap, and Vite on port `5173`. Keep presentation separate from fetching and domain logic, and support loading, empty, success/data, and accessible error states for every API-backed page.
- Logic tier decision: Implement Express and TypeScript routes under `octofit-tracker/backend/src` for all `/api/*` contracts and keep business behavior in explicit service functions. Listen on port `8000`, validate request values before database operations, return deliberate 4xx responses for invalid input, and keep Mongoose validation in schemas rather than routes.
- Data tier decision: Complete Mongoose models in `octofit-tracker/backend/src/models` for users, teams, activities, and workouts. Use the shared database configuration and MongoDB on port `27017`, with stable seed upserts that preserve unrelated user data and reconcile demo team membership.
- Activity tracking approach: Require `userId`, `teamId`, `type`, and `minutes` in `POST /api/activities`; validate that both IDs are well formed and refer to existing users and teams. Return a deliberate 4xx instead of a cast-error 500 or placeholder 501 when input or references are invalid. Store the submitted `user`, `team`, `type`, and `minutes`, then compute `points` and set `occurredAt`. Support loading, empty, error, and data states in the activity UI.
- Team management approach: Require a non-empty team name in `POST /api/teams` and reject missing or invalid names with `400`. Preserve submitted `name` and `mascot` values, keep members as a user reference array, and align team creation and team listing with the API contract.
- Leaderboard approach: Aggregate activity `points` for each team, sum all matching activities, and sort teams from the highest `totalPoints` to the lowest. Return each entry as `{ teamName, totalPoints, rank }`, assigning consecutive 1-based ranks in sorted order.
- Workout suggestions approach: Resolve `:userEmail` to the matching seeded user, then recommend workouts from that user's recent activity patterns and `fitnessGoal`. Make the first suggestion's `focus` match the user's goal or dominant recent activity and include a `reason` explaining the recommendation. Return a deliberate 4xx, such as `404`, when no user matches the email.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - Baseline: 4 of 5 tests fail and 1 passes. The failures indicate missing Mongoose validation for required user identity and goals, team name/mascot/member structure, activity links and fields, and workout focus/duration/difficulty fields.
  - After implementation: Re-run this command until all data-contract tests pass.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - Baseline: all 4 tests fail. Invalid activity and team requests currently receive placeholder `501` responses instead of deliberate `400` responses; leaderboard returns an empty result instead of ranked team totals; and workout suggestions lack the expected matching reason/title behavior.
  - After implementation: Re-run this command until activity/team validation and creation, leaderboard aggregation/ranking, and workout recommendation behavior satisfy the API contract.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - Baseline: all 15 tests fail. The pages currently render `Implementation pending` instead of API data and do not satisfy loading, empty, error, success, accessible content, or workout-email selection behavior.
  - After implementation: Re-run this command until all activity, team, leaderboard, workout, and route-state presentation tests pass.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - Baseline: passes with `tsc --noEmit`.
  - After implementation: Re-run this command to catch backend type errors.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - Baseline: passes with TypeScript checking and Vite production bundling.
  - After implementation: Re-run this command to verify the frontend still type-checks and bundles successfully.
