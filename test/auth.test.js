import test from "node:test";
import assert from "node:assert/strict";
import { signIn, signOut, currentUser } from "../src/api/auth.js";
import { entriesApi } from "../src/api/entriesApi.js";
import { startDemo, endDemo, inDemo, demoApi } from "../src/api/demo.js";

const user = { _id: "owner", email: "owner@example.com" };
const credentials = { email: user.email, password: crypto.randomUUID() };

function responses(t, ...queue) {
  return t.mock.method(globalThis, "fetch", async (path, options) => {
    const [expected, method, status, data] = queue.shift();
    assert.equal(path, "/api/" + expected);
    assert.equal(options.method, method);
    assert.equal(options.credentials, "include");
    assert.equal(options.cache, "no-store");
    if (method === "POST") {
      assert.equal(options.headers["Content-Type"], "application/json");
      assert.deepEqual(
        JSON.parse(options.body),
        expected === "auth/logout" ? {} : credentials,
      );
    }
    return Response.json({ success: status < 400, data }, { status });
  });
}

test("registration, restoration, login and logout use the same-origin session", async (t) => {
  const calls = responses(
    t,
    ["auth/register", "POST", 201, user],
    ["auth/me", "GET", 200, user],
    ["auth/me", "GET", 200, user],
    ["auth/logout", "POST", 200],
    ["auth/me", "GET", 401],
    ["auth/login", "POST", 200, user],
    ["auth/me", "GET", 200, user],
  );
  assert.deepEqual(await signIn(true, credentials), { user });
  assert.deepEqual(await currentUser(), user);
  await signOut();
  assert.equal(await currentUser(), null);
  assert.deepEqual(await signIn(false, credentials), { user });
  assert.equal(calls.mock.callCount(), 7);
});

test("blocked cookies and mismatched sessions cannot unlock a journal", async (t) => {
  responses(
    t,
    ["auth/register", "POST", 201, user],
    ["auth/me", "GET", 401],
    ["auth/login", "POST", 200, user],
    ["auth/me", "GET", 200, { ...user, _id: "other" }],
    ["auth/login", "POST", 429],
    ["auth/logout", "POST", 503],
  );
  assert.match((await signIn(true, credentials)).error, /cookies/);
  assert.match((await signIn(false, credentials)).error, /verify/);
  assert.match((await signIn(false, credentials)).error, /attempts/);
  await assert.rejects(signOut(), /Sign out failed/);
});

test("journal requests report an expired session without falling back to demo", async (t) => {
  responses(
    t,
    ["entries?month=3&year=2026", "GET", 401],
    ["entries/record", "DELETE", 401],
  );
  const expired = t.mock.fn();
  const api = entriesApi(expired);
  await api.loadEntries({ month: 3, year: 2026 });
  await api.deleteEntry("record");
  assert.equal(expired.mock.callCount(), 2);
});

test("demo operations stay in one storage namespace and exit clears only that journal", async (t) => {
  const network = t.mock.method(globalThis, "fetch", () => {
    throw new Error("unexpected request");
  });
  const storage = new Map([["unrelated", "keep"]]);
  const previous = Object.getOwnPropertyDescriptor(
    globalThis,
    "sessionStorage",
  );
  Object.defineProperty(globalThis, "sessionStorage", {
    configurable: true,
    value: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: (key) => storage.delete(key),
    },
  });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, "sessionStorage", previous);
    else delete globalThis.sessionStorage;
  });
  startDemo();
  assert.ok(inDemo());
  const entry = {
    date: "2026-02-02",
    hours: 4,
    intensity: 2,
    challenge: "Review",
  };
  const { _id } = (await demoApi.submitEntry(entry)).data.data;
  assert.equal((await demoApi.submitEntry(entry)).status, 409);
  await demoApi.updateEntry(_id, { ...entry, hours: 6 });
  assert.equal(
    (await demoApi.loadEntryByDate(entry.date)).data.data[0].hours,
    6,
  );
  assert.deepEqual(
    (await demoApi.loadEntries({ month: 3, year: 2026 })).data.data,
    [],
  );
  await demoApi.deleteEntry(_id);
  assert.deepEqual((await demoApi.loadEntries()).data.data, []);
  await demoApi.submitEntry(entry);
  endDemo();
  assert.equal(inDemo(), false);
  assert.deepEqual([...storage], [["unrelated", "keep"]]);
  await assert.rejects(demoApi.loadEntries());
  assert.equal(network.mock.callCount(), 0);
});
