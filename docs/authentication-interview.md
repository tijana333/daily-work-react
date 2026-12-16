# Daily Work · Authentication interview guide

Paths start at the root of the named repository.

### 1. How does a protected link survive a reload?

React Context starts in a checking state. The provider asks the backend for the current account before mounting a journal. A guest visits the login page and returns to an allowed internal route after signing in. Changing identity remounts the journal so stale edits are discarded.

Frontend · `src/auth/AuthProvider.jsx`, `src/hooks/useAuth.js`, `src/App.jsx`

### 2. Why verify the session immediately after registration?

A browser can receive a 201 response and reject the cookie. The client requests `/api/auth/me` and compares its account ID with the registration response. A missing or different ID keeps the workspace locked.

Frontend · `src/api/auth.js`, `test/auth.test.js`

### 3. Why use Argon2id for passwords and SHA-256 for sessions?

Passwords may be predictable. Salted Argon2id makes each guess cost memory and time, using 19 MiB, two passes and one lane here. Session tokens already contain 32 random bytes. SHA-256 enables an indexed lookup without storing the bearer token. The password hash is excluded from ordinary queries.

Backend · `src/lib/auth/credentials.ts`, `src/lib/auth/session.ts`, `src/lib/db/models/User.ts`

### 4. How do session expiry and logout work?

The browser holds a host-only HttpOnly cookie. Each session lookup checks an absolute seven-day expiry even when MongoDB has not yet deleted the row. Logout deletes the digest and expires the cookie. Other account tabs receive a change event and recheck the session.

Backend · `src/lib/auth/session.ts`, `app/api/auth/logout/route.ts`

Frontend · `src/auth/AuthProvider.jsx`

### 5. Why use a same-origin proxy?

The two Vercel projects have different hostnames. Direct requests can lose cookies under third-party restrictions. Fetch uses relative paths with credentials, and Vite or Vercel forwards requests server-side. The API rewrite precedes the SPA fallback so the browser receives JSON.

Frontend · `src/api/request.js`, `vite.config.js`, `vercel.ts`, `test/proxy.test.js`

### 6. Why check Origin even with an HttpOnly cookie?

HttpOnly prevents JavaScript from reading the cookie. A browser can still attach it to requests. The API checks the exact trusted Origin on writes, including login and logout, enforces JSON on POST and PUT, and restricts credentialed CORS. Anonymous reads still require a session for private data.

Backend · `src/lib/auth/api.ts`, `src/lib/environment.ts`

### 7. What stops a user from editing someone else’s entry?

The server takes the owner from the session and includes it in the same database operation as the entry ID. Missing and foreign IDs both return 404. The server also scopes list queries and matches the owner before aggregating statistics.

Backend · `app/api/entries/[id]/route.ts`, `app/api/entries/route.ts`, `app/api/stats/route.ts`

### 8. How can two people log the same date safely?

The unique index combines user ID and date. Concurrent duplicate writes by one account produce a conflict, while two different users can save the same date. A new collection also isolates legacy records whose owners are unknown.

Backend · `src/lib/db/models/Entry.ts`, `test/auth.test.mjs`

### 9. How does throttling work across serverless instances?

Atomic MongoDB counters share 15-minute windows across registration and login. The limits are 10 per normalized email and 40 per source address. The API sends 429 and Retry-After. Window boundaries can allow bursts. Proxy address forwarding needs verification on the hosted deployment.

Backend · `src/lib/auth/credentials.ts`, `test/auth.test.mjs`

### 10. How does Try Demo reuse the existing screens safely?

The provider selects a separate storage adapter with the same journal methods. It reads a tab-scoped sessionStorage key and never falls back to the API. Reload keeps demo entries, exit clears only that key, and account credentials never enter browser storage accessible to JavaScript.

Frontend · `src/api/demo.js`, `src/hooks/useEntries.js`, `src/auth/AuthProvider.jsx`, `test/auth.test.js`
