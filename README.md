# Bug Tracker (MERN)

A role-based bug tracking web app built with **MongoDB, Express, React and Node.js**. Admins report and manage bugs, assign them to developers, and developers respond to the bugs assigned to them.

Built as the Frigga Cloud Software Developer Intern technical assessment.
## Demo Video

A short walkthrough of the app (sign up, create a bug, assign it, developer response, resolve):

[▶ Watch the demo recording](https://drive.google.com/drive/folders/1TPE6hntbUFNr2yQt-f1bI6WbGsUWM-2Z?usp=drive_link)

## Problem it solves

Small teams often track bugs in chats and spreadsheets, so ownership and status get lost. This app gives each bug a clear owner, an assigned developer, a priority, a status and a developer response, with permissions enforced on the server.

## Features

- **Authentication:** sign up and log in with JWT (1-hour expiry), passwords hashed with bcrypt.
- **Two roles:**
  - **Admin:** reports bugs, edits, deletes and resolves/reopens the bugs they created.
  - **Developer:** views bugs and responds to bugs assigned to them.
- **Bug fields:** title, version, priority (High / Moderate / Low), steps to reproduce, markdown details, assignee.
- **Dashboard:** counts of total, active and resolved bugs by priority.
- **Bug list:** browse bugs, filter by status, open a bug for the full view.
- **Validation and errors:** required fields, enums, unique emails, consistent JSON error responses (400 / 401 / 403 / 404 / 409).
- **Server-side authorization:** permissions are checked in the API, not just hidden in the UI.

## Screenshots

<table>
  <tr>
    <td align="center"><b>Login</b><br><img src="bug-tracker/docs/LogIn.png" width="300"></td>
    <td align="center"><b>Sign up</b><br><img src="bug-tracker/docs/SignUp.png" width="300"></td>
    <td align="center"><b>Dashboard</b><br><img src="bug-tracker/docs/Dashboard.png" width="300"></td>
  </tr>
  <tr>
    <td align="center"><b>View bugs</b><br><img src="bug-tracker/docs/Viewbugs.png" width="300"></td>
    <td align="center"><b>Report a bug</b><br><img src="bug-tracker/docs/BuginputForm.png" width="300"></td>
    <td></td>
  </tr>
</table>
<!-- Add after you take it: ![Tests passing](bug-tracker/docs/Tests.png) -->

## Tech stack

| Layer | Technology |
|---|---|
| Database | MongoDB, Mongoose |
| Backend | Node.js, Express, JWT, bcryptjs |
| Frontend | React, Vite, Redux Toolkit, Material UI, Axios |
| Testing | Vitest, Supertest, mongodb-memory-server |

## Architecture

```
bug-tracker/
├── backend/
│   ├── app.js              Express app (routes, error handlers); exported for tests
│   ├── server.js           Loads env, connects to MongoDB, starts the server
│   ├── Routes/             URL -> controller mapping
│   ├── Controllers/        Request handling, validation, permission checks
│   ├── Model/              Mongoose schemas (User, Bug)
│   ├── middleware/auth.js  Verifies the Bearer JWT, attaches user id/role/name
│   └── tests/              Integration tests
└── frontend/
    └── src/
        ├── Views/          Pages and components (Auth, Dashboard, bug list, forms)
        ├── Controllers/    Redux slices and the Axios API client
        └── Models/         Form defaults and constants
```

**Flow:** the React app calls the REST API with `Authorization: Bearer <token>` (added by an Axios interceptor). The `auth` middleware verifies the token, controllers check the caller's role and ownership, then read or write MongoDB through Mongoose.

### Permission rules (enforced on the server)

| Action | Who |
|---|---|
| Create a bug | Admin |
| Edit, delete, resolve/reopen a bug | The admin who created it |
| Add a developer response | The developer the bug is assigned to |
| List bugs and developers | Any logged-in user |

### API

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/user/signup` | No | Create an account |
| POST | `/user/signin` | No | Log in, returns user and token |
| GET | `/user/dev` | Yes | List developers (no password hashes) |
| GET | `/bugs` | Yes | List bugs |
| POST | `/bugs` | Admin | Create a bug |
| PATCH | `/bugs/:id` | Creator | Edit allowed fields |
| DELETE | `/bugs/:id` | Creator | Delete a bug |
| PATCH | `/bugs/:id/isResolved` | Creator | Toggle resolved status |
| PATCH | `/bugs/:id/devRespond` | Assigned developer | Set the developer response |

## Setup

**Prerequisites:** Node.js 22 or later, and MongoDB (local, or a free MongoDB Atlas cluster).

```bash
git clone https://github.com/mani0019/Frigga-Assignment-Bug-Tracker-Project.git
cd Frigga-Assignment-Bug-Tracker-Project/bug-tracker
```

**Backend**
```bash
cd backend
npm install
cp .env.example .env      # then edit .env
```
`.env`:
```
DB_URI=mongodb://127.0.0.1:27017/bugtracker
SECRET_KEY=replace_with_a_long_random_string
PORT=3350
```

**Frontend**
```bash
cd ../frontend
npm install
```
Optional `frontend/.env` (defaults to `http://localhost:3350`):
```
VITE_API_URL=http://localhost:3350
```

## Run

```bash
# terminal 1
cd bug-tracker/backend && npm run dev

# terminal 2
cd bug-tracker/frontend && npm run dev
```
Open the URL Vite prints (usually http://localhost:5173). Sign up one **admin** and one **developer** account to try the full flow: the admin creates a bug and assigns it to the developer, the developer responds, the admin resolves it.

## Tests

```bash
cd bug-tracker/backend
npm test
```
23 integration tests run the API against an in-memory MongoDB (your real database is never touched). They cover signup and signin, the auth middleware, bug create/read/update/delete, validation, ownership and role permissions, developer responses, and error handling. The first run downloads an in-memory MongoDB binary, so it needs internet and takes a minute.

## Testing and debugging notes

I wrote the tests against the original code first: **16 of 23 failed**, which confirmed the problems were real. The main bugs found and fixed:

- Auth middleware never answered requests with a missing or invalid token (the client hung).
- `signup` was missing a `return` after the duplicate-user check, so duplicate users were created.
- Password hashes were returned in signup, signin and developer-list responses.
- Bug updates accepted the whole request body, so `creator` could be overwritten.
- Anyone logged in could edit or delete anyone's bugs; there were no server-side role checks.
- `createdOn` defaulted to the server start time instead of the creation time.
- No input validation (empty bugs, invalid priorities, malformed emails, injected query objects).
- Several handlers had no error handling and crashed on unknown ids.

## AI Development Experience (Code0)

I used the **Code0 VS Code extension** as a code reviewer and planner, and verified everything it suggested myself. I also used a second AI assistant (Claude) to help write and test the fixes. I list what each tool actually did so the credit is accurate.

### Code0 tasks

**1. Whole-project analysis and review**
- *Prompt:* asked Code0 to act as an experienced MERN developer and review structure and code.
- *How it helped:* it read the frontend and backend, ran the frontend build, and returned a prioritized list (must-fix, important, code quality). It correctly flagged the auth middleware, the `signup` missing return, password hashes in responses, unrestricted `updateBug`, missing server-side role checks, public `GET /bugs`, and no tests.
- *What I verified myself:* I reproduced each issue by reading the code paths, then wrote tests that demonstrate them. 16 of 23 failed on the original code.
- *Outcome:* these findings became my fix list.

**2. Checking its claims critically**
- Code0 said the dashboard counted resolved bugs using priorities 4 to 6. I checked `dashBoard.jsx`: it counts `priority` and `isResolved` independently, so that claim did not apply and I changed nothing.
- I did not adopt its suggestion to move tokens to HTTP-only cookies. That needs coordinated CORS and deployment changes, so I listed it as a limitation.
- *Outcome:* only verified issues were fixed.

**3. Turning the review into backend fixes and tests**
- *Fixes:* 401 on bad tokens, early return on duplicate signup (409), input validation, NoSQL injection guard, no password hashes in responses, field whitelisting, schema validation and enums, 404 handling, try/catch on handlers, and role/ownership permissions.
- *Tests:* 23 integration tests (Vitest, Supertest, in-memory MongoDB).
- *What I verified myself:* ran the suite on the original code (16 failed), then on the fixed code (all pass), and tested manually with fresh admin and developer accounts.
- *Outcome:* the API enforces the same rules the UI already showed.

**4. Plan generation and a tooling limitation**
- Code0 produced an 8-task implementation plan. Its automated execution then stopped: the Copilot CLI was not signed in, and CodeZero could not add my folder because it was not yet a Git repository, so it applied no changes.
- *Outcome:* I used its plan as a checklist and implemented and tested the items myself.

### What I learned
- AI reviews are a good first pass but contain mistakes (the dashboard claim), so every finding needs checking.
- Tests are the best way to validate AI-suggested changes.
- Server-side authorization matters even when the UI hides the buttons.

## Known limitations

- The JWT lives in `localStorage` and expires after 1 hour with no refresh; the user must log in again.
- Signup lets a user choose the `admin` role; there is no separate admin provisioning flow.
- CORS is open to all origins; restrict it to the frontend origin in production.
- No pagination or server-side filtering on `GET /bugs`; the frontend filters in the browser.
- No password reset or email verification.
- The first `npm test` run needs internet to download the in-memory MongoDB binary.
- Frontend has no automated tests.
