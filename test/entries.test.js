import { test } from "node:test";
import assert from "node:assert/strict";
import { draftFor, validate } from "../src/components/EntryForm/entry.js";
import { summarize } from "../src/utils/entries.js";
import { parseLocalDate, toLocalDateString } from "../src/utils/dates.js";

const today = "2026-01-01";
const valid = { ...draftFor(today), challenge: "Work", hours: "7.5" };

test("dates remain on the local calendar day across ISO timestamps and leap days", () => {
  for (const date of ["2024-02-29", "2026-01-01", "2026-12-31"]) {
    assert.equal(toLocalDateString(parseLocalDate(date + "T00:00:00Z")), date);
  }
});

test("a new draft has no existing ID and an edit preserves zero hours", () => {
  assert.equal(draftFor(today).id, undefined);
  assert.equal(draftFor(today).intensity, 1);
  const edit = draftFor(today, { _id: "id", hours: 0, intensity: 5 });
  assert.equal(edit.hours, "0");
  assert.equal(edit.intensity, 5);
  assert.equal(edit.id, "id");
});

test("dates are required and cannot be in the future", () => {
  for (const date of ["", "2026-01-02"]) {
    assert.ok(validate({ ...valid, date }, today).date);
  }
  assert.deepEqual(validate({ ...valid, date: "2025-12-31" }, today), {});
});

test("hours must be within 0–24 and in half-hour increments", () => {
  for (const hours of ["0", "0.5", "7.5", "24"]) {
    assert.deepEqual(validate({ ...valid, hours }, today), {});
  }
  for (const hours of ["", "not a number", "-0.5", "7.25", "24.5"]) {
    assert.ok(validate({ ...valid, hours }, today).hours);
  }
});

test("trimmed challenge is required and text limits are inclusive", () => {
  assert.ok(validate({ ...valid, challenge: "   " }, today).challenge);
  for (const [field, max] of [
    ["challenge", 100],
    ["note", 500],
  ]) {
    assert.deepEqual(
      validate({ ...valid, [field]: " " + "a".repeat(max) + " " }, today),
      {},
    );
    assert.ok(
      validate({ ...valid, [field]: "a".repeat(max + 1) }, today)[field],
    );
  }
});

test("monthly statistics preserve numeric totals, zero-hour days and one-decimal averages", () => {
  assert.deepEqual(summarize([]), {
    totalHours: 0,
    daysLogged: 0,
    averageIntensity: 0,
  });
  assert.deepEqual(
    summarize([
      { hours: "8", intensity: "1" },
      { hours: 0, intensity: 5 },
      { hours: 5.5, intensity: 4 },
    ]),
    { totalHours: 13.5, daysLogged: 3, averageIntensity: "3.3" },
  );
});
