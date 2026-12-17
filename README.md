<h1 align="center"><img src="public/favicon.svg" width="30" alt=""> Daily Work</h1>

<p align="center">A work journal for tracking hours, effort and the challenges behind each day.</p>

<p align="center">
  <img src="docs/readme/stack.svg" width="410" alt="React 19, Vite 8, Next.js 16 and MongoDB">
</p>

<p align="center">
  <strong><a href="https://daily-work-react.vercel.app/">Open Daily Work</a></strong> &nbsp; · &nbsp;
  <strong><a href="#authentication">How authentication works</a></strong>
</p>

[Tour](#product-tour) · [Architecture](#architecture) · [Implementation](#implementation) · [Local setup](#local-setup) · [Testing](#testing) · [Limitations](#limitations)

![Today with a draft entry, hours and intensity controls, weekly totals and a reflection prompt](docs/readme/today.webp)

**Sign in or create an account** to keep a private journal across devices. The live application saves entries to your account and calculates activity from your records only.

**Try Demo** starts an empty journal without registration. Entries survive a refresh in the same tab. Choose **Exit demo** to clear them. Demo entries never reach the server.

## Product tour

Two days can take the same number of hours and feel completely different. Daily Work keeps time and intensity separate so you can spot a demanding week, then open the entries to see what made it difficult.

| View | What you can do |
| --- | --- |
| [Today](src/components/EntryForm/EntryForm.jsx) · `/` | Log hours and a challenge, rate effort from Light to Maximum, and add an optional note. Pick a previous date to revisit that day. |
| [Overview](src/components/Heatmap/Heatmap.jsx) · `/overview` | Compare monthly totals with the intensity calendar. Hover, focus or tap a logged day to see its hours and rating. |
| [Entries](src/components/EntriesList/EntriesList.jsx) · `/entries` | Search a month or the available history, sort the results, and open a record to edit it or confirm deletion. |

### Desktop

| Monthly activity | Work history |
| --- | --- |
| [![Monthly statistics and a calendar with five shades of violet](docs/readme/overview.webp)](docs/readme/overview.webp) | [![Dated entries with challenges, hours, intensity and row actions](docs/readme/entries.webp)](docs/readme/entries.webp) |

### Mobile

| Daily log | Calendar | Entry details |
| --- | --- | --- |
| ![Stacked input fields and a full-width save button](docs/readme/today-mobile.webp) | ![Monthly metrics and a seven-column calendar on a phone](docs/readme/overview-mobile.webp) | ![Entry dialog with hours, rating, challenge, note and editing actions](docs/readme/details-mobile.webp) |

Chrome captured the local production build using a fixed date and isolated, in-memory entries. The first image shows a draft. After saving it, October totals **131.5 hours across 20 days**, with an average intensity of **3.0/5**. The browser intercepted these requests, so the screenshots contain no live journal data.

## Architecture

![React uses Fetch over HTTPS to call Next.js route handlers. Zod checks writes and Mongoose connects the API to MongoDB.](docs/readme/architecture.svg)

This repository contains the React application and Vercel routing configuration. The Next.js API lives in a separate private repository. It validates writes, enforces ownership and manages the database connection. The [REST client](src/api/request.js) centralizes the endpoint, JSON encoding and response parsing. Components receive the HTTP status, success flag and response body.

| Layer | Technology and role |
| --- | --- |
| Interface | React 19 and JavaScript handle controlled inputs and view state. React Router 7 keeps each screen addressable. |
| Presentation | CSS custom properties coordinate spacing, typography and color. Fontsource serves Inter locally, and Lucide supplies SVG icons. |
| Tooling | Vite 8 runs the development server and bundles static assets. ESLint checks JavaScript and hook usage. |
| API | Next.js 16 route handlers in TypeScript process requests. Zod validates dates, numeric ranges and text lengths. |
| Storage | Mongoose reuses the MongoDB connection and defines a timestamped entry schema with a unique index on owner and date. |

### Authentication

[AuthProvider](src/auth/AuthProvider.jsx) checks `GET /api/auth/me` before mounting a private route. Registration and login post credentials to `/api/auth/register` or `/api/auth/login`, then confirm the session through `me`. React keeps the returned identity in memory. The browser handles the HttpOnly cookie. A journal 401 or successful `POST /api/auth/logout` unmounts the workspace and its drafts.

The provider selects the [account API](src/api/entriesApi.js) or the [demo adapter](src/api/demo.js). Components access the selected journal through [useAuth](src/hooks/useAuth.js). The backend derives ownership from the session. Demo entries live under a dedicated `sessionStorage` key. Demo mode never sends journal requests or imports account data.

The backend hashes passwords with salted Argon2id (19 MiB, two passes, one lane) and rate-limits login and registration. It stores the SHA-256 digest of a random 32-byte session token. The production cookie is host-only, Secure and HttpOnly with SameSite=None. Every lookup enforces the seven-day deadline. All writes must come from the configured Origin. Each entry operation uses the authenticated owner, and statistics match that owner before aggregation.

React Context holds the verified identity and adapter in memory. Account tabs use BroadcastChannel to recheck sessions after a sign-in or sign-out. The route guard controls rendering. The API enforces authorization independently.

### API requests

| Request | When the client uses it |
| --- | --- |
| `GET /api/entries?date=2026-10-29` | Check whether the selected day already has an entry |
| `GET /api/entries?month=10&year=2026` | Load a month for the calendar, weekly summary or history |
| `GET /api/entries` | Load the default history for **All entries** |
| `POST /api/entries` | Create a record. A duplicate date returns `409` |
| `PUT /api/entries/:id` | Update an existing record by its MongoDB ID |
| `DELETE /api/entries/:id` | Remove the confirmed record and refresh the list |

## Implementation

- **State ownership.** [App](src/App.jsx) passes the selected entry from history to Today. Each screen uses `useState` for its draft, filters or active month. The detail dialog reads the selected list item directly.
- **Date lookup.** Changing dates clears the previous record ID. The form disables submission during lookup and chooses create or update from the resulting draft. The lookup and [useEntries](src/hooks/useEntries.js) use `useEffect` cleanup to ignore late responses when the selection changes.
- **Validation.** The [form rules](src/components/EntryForm/entry.js) require a date no later than today, 0–24 hours in half-hour steps, and a trimmed challenge of 1–100 characters. Notes allow 500 characters. The five intensity choices map to integers 1–5. The API accepts finer hour increments and makes the challenge optional.
- **Search and sorting.** The API selects the date range. The browser matches the stored date, challenge and note case-insensitively. Results default to newest first. Sorting by hours or intensity puts the highest values first and breaks ties by newest date.
- **Activity.** [Local date helpers](src/utils/dates.js) preserve the calendar day across time zones. The Monday–Sunday summary fetches the previous month when needed. [Monthly calculations](src/utils/entries.js) count zero-hour entries as logged days and weight each rating equally. Calendar color represents intensity.

### Project structure

```text
src/
├── main.jsx, App.jsx    BrowserRouter, routes and edit handoff
├── index.css           Design tokens and shared controls
├── api/                Credentialed Fetch client and demo adapter
├── auth/               Session provider, account forms and profile
├── assets/             Weekly landscape illustration
├── components/
│   ├── Workspace/      Navigation, help and shortcuts
│   ├── EntryForm/      Draft, validation, reflection and week summary
│   ├── Heatmap/        Month picker, statistics and activity calendar
│   ├── EntriesList/    History, filters and sorting
│   ├── EntryCard/      Individual record and actions
│   ├── EntryModal/     Details and deletion confirmation
│   └── shared/         Dialog, intensity display, headers and errors
├── hooks/              Shared loading, retries and stale response handling
└── utils/              Dates, intensity labels and totals
test/                   Node regression tests
docs/                   Screenshots, diagram and redesign comparison
```

## Local setup

Use Node.js 24 and npm. Local Vite requires **no environment variables**. Development and `npm run preview` proxy `/api` to `http://127.0.0.1:3000`.

```bash
git clone https://github.com/tijana333/daily-work-react.git
cd daily-work-react
npm ci
npm run dev
```

Open the URL Vite prints, usually `http://localhost:5173`. Choose **Try Demo** to explore the journal locally without a backend.

For local sign-in, you need access to the private backend. Run its `main` branch on port 3000 with an isolated development `MONGODB_URI`. Set `FRONTEND_ORIGIN=http://localhost:5173` in the backend environment. Keep credentials out of frontend files. Use the same hostname and port when opening the frontend so the backend can validate Origin on writes.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite with hot reloading |
| `npm run lint` | Check source files with ESLint |
| `npm run typecheck` | Check JavaScript, JSX and routing config with TypeScript |
| `npm test` | Run the built-in Node test runner |
| `npm run build` | Bundle the frontend into `dist/` |
| `npm run preview` | Serve the existing production build locally |

### Same-origin routing

[Vite](vite.config.js) proxies local requests. [Vercel configuration](vercel.ts) selects the destination at build time, before the SPA fallback. Only a production build selects the production API. On Vercel Preview, set `PREVIEW_API_ORIGIN` to `https://daily-work-git-feature-authentication-tijanas-projects-d3ef5493.vercel.app` for `feature/authentication` only. The backend Vercel project is named `daily-work`. The build rejects missing values and any other destination. For another branch, review and pin its isolated backend alias before enabling Preview.

[The Preview function](api/preview.js) forwards a short-lived Vercel OIDC identity to the pinned API. The backend trusts only the frontend project’s Preview environment for Preview access. The function forwards the original browser Origin and only the Daily Work session cookie. It rejects redirects and excludes Vercel access cookies. In production, Vercel rewrites `/api/*` directly to `https://daily-work-backend.vercel.app/api/*`. The browser sees only the frontend origin, so session restoration works with third-party cookies blocked. The backend alone holds the database credentials.

The matching backend Preview needs `PREVIEW_FRONTEND_ORIGIN` set to the exact frontend alias, plus `PREVIEW_MONGODB_URI` scoped to a disposable database. Use Vercel's branch-specific Preview settings. Keep protection enabled. A login redirect or HTML response from the upstream blocks verification. Check Cookie, Set-Cookie, Origin and private cache settings without recording their sensitive values.

See [ten implementation questions](docs/authentication-interview.md) for a walkthrough of authentication and data isolation.

## Testing

| Scope | Coverage |
| --- | --- |
| [Proxy tests](test/proxy.test.js) | Environment routing, unsafe origins and SPA rewrite order |
| [Authentication tests](test/auth.test.js) | Session checks, failed session verification, expired sessions and isolated demo storage |
| [Six regression tests](test/entries.test.js) | Local dates, leap days, draft initialization, zero hours, input boundaries and monthly calculations |
| Isolated browser checks | Create, read, edit, delete, validation, saving and saved feedback, conflicts, failed requests, retries, filtering, sorting and calendar navigation |
| Accessibility and layout | Chrome with Playwright and axe, keyboard navigation, touch emulation, reduced motion and viewport checks from 320 to 1920 pixels |

Only the Node tests run under `npm test`. The browser checks were run separately.

**Local and Preview verification.** Chrome used the compiled backend and disposable MongoDB with third-party cookies blocked. Registration, session restoration, account isolation, logout and demo CRUD were checked locally. Separate checks on protected Vercel Preview verified registration, session restoration, owner-scoped CRUD, revocation and rate limiting using isolated Atlas data.

**Production verification.** With third-party cookies blocked, the release checks covered registration, sign-in, session restoration and two accounts logging the same date. Cross-account reads, edits and deletes failed. Logout invalidated the session. Try Demo saved and reloaded an entry without journal API traffic. The test entries and accounts were removed.

### Accessibility and responsive design

The sidebar becomes a modal drawer at 960px and below. History rows stack on small screens. Inputs expose validation messages, the intensity selector uses native radio buttons, and dialogs restore focus on close. The calendar provides text equivalents for color, and animations respect reduced motion.

| Shortcut | Action |
| --- | --- |
| **Alt + 1 / 2 / 3** | Open Today, Overview or Entries |
| **Ctrl / ⌘ + Enter** | Save the current draft |
| **Esc** | Dismiss a dialog or calendar tooltip |

## Limitations

- Demo entries stay in the browser tab and cannot be transferred to an account.
- **All entries** requests the latest 100 records by default. Search and sorting apply only to the returned records. There is no pagination.
- Drafts live in memory. Leaving Today or reloading the page discards unsaved changes. Saving account entries requires an API connection.

---

**Tijana Đuknić** · [GitHub](https://github.com/tijana333) · [LinkedIn](https://www.linkedin.com/in/tijana-%C4%91ukni%C4%87-2175822b8/)
