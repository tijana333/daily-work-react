export const limits = { challenge: 100, note: 500 };

export function draftFor(date, entry) {
  return {
    date,
    id: entry?._id,
    hours: String(entry?.hours ?? ""),
    challenge: entry?.challenge ?? "",
    note: entry?.note ?? "",
    intensity: Number(entry?.intensity ?? 1),
  };
}

export function validate(draft, today) {
  /** @type {Record<string, string>} */
  const errors = {};
  if (!draft.date) errors.date = "Choose a date.";
  else if (draft.date > today) errors.date = "Choose today or an earlier date.";

  const hours = Number(draft.hours);
  if (!draft.hours.trim()) errors.hours = "Enter your hours worked.";
  else if (!Number.isFinite(hours) || hours < 0 || hours > 24)
    errors.hours = "Enter a number from 0 to 24.";
  else if (!Number.isInteger(hours * 2))
    errors.hours = "Use half-hour steps, such as 7.5.";

  if (!draft.challenge.trim())
    errors.challenge = "Describe the day’s challenge.";
  for (const [field, limit] of Object.entries(limits)) {
    if (draft[field].trim().length > limit)
      errors[field] = "Keep this to " + limit + " characters or fewer.";
  }
  return errors;
}
