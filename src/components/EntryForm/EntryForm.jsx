import { useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  Check,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  Clock3,
  LoaderCircle,
  Minus,
  Plus,
  SquarePen,
  Sun,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { getTodayDate, parseLocalDate } from "../../utils/dates";
import { levels } from "../../utils/entries";
import PageHeader from "../shared/PageHeader";
import Intensity from "../shared/Intensity";
import WeekSummary from "./WeekSummary";
import Reflection from "./Reflection";
import { draftFor, limits, validate } from "./entry";
import "./EntryForm.css";

function Field({ name, label, error, children, count = 0 }) {
  return (
    <div className="field">
      <div className="row-between">
        <label htmlFor={name}>
          {label}{" "}
          {name === "note" ? (
            <span className="optional">(optional)</span>
          ) : (
            <span aria-hidden="true" className="required">
              *
            </span>
          )}
        </label>
        {limits[name] && (
          <span
            id={name + "-count"}
            className={count > limits[name] ? "error-text" : "counter"}
          >
            {count} / {limits[name]}
          </span>
        )}
      </div>
      {children}
      {error && (
        <span className="error-text" role="alert" id={name + "-error"}>
          {error}
        </span>
      )}
    </div>
  );
}

function EntryForm({ entryToEdit }) {
  const {
    journal: { loadEntryByDate, submitEntry, updateEntry },
  } = useAuth();
  const today = getTodayDate();
  const [draft, setDraft] = useState(() =>
    draftFor(entryToEdit?.date.slice(0, 10) ?? today, entryToEdit),
  );
  const [lookup, setLookup] = useState(entryToEdit ? null : today);
  const [errors, setErrors] = useState(
    /** @type {Record<string, string>} */ ({}),
  );
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [revision, setRevision] = useState(0);
  const form = useRef(null);
  const busy = Boolean(lookup) || saving;

  useEffect(() => {
    if (!lookup) return;
    let ignore = false;

    async function checkDate() {
      try {
        const response = await loadEntryByDate(lookup);
        if (!response.ok) throw new Error();
        const entry = response.data?.data?.[0];
        if (!ignore && entry) setDraft(draftFor(lookup, entry));
      } catch {
        if (!ignore)
          setErrors({
            lookup:
              "Couldn’t check for an existing entry. You can still try saving.",
          });
      } finally {
        if (!ignore) setLookup(null);
      }
    }

    checkDate();
    return () => {
      ignore = true;
    };
  }, [lookup, loadEntryByDate]);

  useEffect(() => {
    function saveShortcut(event) {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key === "Enter" &&
        !document.querySelector("dialog[open]")
      ) {
        event.preventDefault();
        form.current.requestSubmit();
      }
    }
    window.addEventListener("keydown", saveShortcut);
    return () => window.removeEventListener("keydown", saveShortcut);
  }, []);

  function change(name, value) {
    setSuccess("");
    if (name === "date") {
      // Never let an old entry ID travel to a different date, even if lookup fails.
      setDraft(draft.id ? draftFor(value) : { ...draft, date: value });
      setErrors({});
      setLookup(value && value <= today ? value : null);
    } else {
      setDraft({ ...draft, [name]: value });
      setErrors({ ...errors, [name]: "", server: "" });
    }
  }

  function inputProps(name) {
    return {
      id: name,
      name,
      value: draft[name],
      required: name !== "note",
      disabled: saving || (name !== "date" && Boolean(lookup)),
      onChange: (event) => change(name, event.target.value),
      "aria-invalid": Boolean(errors[name]),
      "aria-describedby": errors[name]
        ? name + "-error"
        : limits[name]
          ? name + "-count"
          : undefined,
    };
  }

  function adjustHours(delta) {
    const value = Number(draft.hours);
    const next =
      delta > 0 ? Math.floor(value * 2) + 1 : Math.ceil(value * 2) - 1;
    change("hours", String(Math.max(0, Math.min(24, next / 2))));
  }

  async function save(event) {
    event.preventDefault();
    if (busy) return;
    setSuccess("");
    const invalid = validate(draft, today);
    setErrors(invalid);
    const first = Object.keys(invalid)[0];
    if (first) {
      form.current.elements.namedItem(first).focus();
      return;
    }

    const entry = {
      date: draft.date,
      hours: Number(draft.hours),
      intensity: draft.intensity,
      challenge: draft.challenge.trim(),
      note: draft.note.trim(),
    };
    setSaving(true);
    try {
      const response = draft.id
        ? await updateEntry(draft.id, entry)
        : await submitEntry(entry);
      if (response.status === 409) {
        setErrors({
          server:
            "An entry already exists for this date. Open it in Entries to edit it.",
        });
      } else if (response.status === 200 || response.status === 201) {
        const saved = draft.id ? "Entry updated" : "Entry saved";
        const day = parseLocalDate(draft.date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });
        setSuccess(draft.date === today ? saved : saved + " for " + day);
        setRevision((value) => value + 1);
        setDraft(draftFor(today));
        setLookup(today);
      } else throw new Error();
    } catch {
      setErrors({
        server:
          "Couldn’t save your entry. Check your connection and try again.",
      });
    } finally {
      setSaving(false);
    }
  }

  function insertPrompt(prompt) {
    change("note", (draft.note ? draft.note + "\n" : "") + prompt + " ");
    form.current.elements.note.focus();
  }

  return (
    <>
      <PageHeader
        title="Today"
        description="Log your work and reflect on your day."
      >
        <time className="today-date with-icon" dateTime={today}>
          <Sun />
          {parseLocalDate(today).toLocaleDateString("en-US", {
            dateStyle: "full",
          })}
        </time>
      </PageHeader>
      <div className="today-layout">
        <form
          ref={form}
          onSubmit={save}
          className="entry-form panel"
          noValidate
        >
          <div className="form-heading row-between">
            <h2 className="with-icon">
              <SquarePen />
              {draft.id ? "Edit entry" : "Daily entry"}
            </h2>
            <span className="form-state with-icon" role="status">
              {lookup && (
                <>
                  <LoaderCircle className="spinner" /> Checking date…
                </>
              )}
            </span>
          </div>
          {errors.lookup && (
            <p role="alert" className="error-text">
              {errors.lookup}
            </p>
          )}

          <div className="form-row">
            <Field name="date" label="Date" error={errors.date}>
              <div className="control-wrap date-wrap">
                <CalendarDays />
                <input {...inputProps("date")} type="date" max={today} />
                <ChevronDown />
              </div>
            </Field>
            <Field name="hours" label="Hours worked" error={errors.hours}>
              <div className="control-wrap hours-wrap">
                <Clock3 />
                <input
                  {...inputProps("hours")}
                  type="number"
                  placeholder="0.0"
                  min="0"
                  max="24"
                  step="0.5"
                  inputMode="decimal"
                />
                <div className="steppers">
                  <button
                    type="button"
                    aria-label="Subtract half an hour"
                    disabled={busy || Number(draft.hours) <= 0}
                    onClick={() => adjustHours(-1)}
                  >
                    <Minus />
                  </button>
                  <button
                    type="button"
                    aria-label="Add half an hour"
                    disabled={busy || Number(draft.hours) >= 24}
                    onClick={() => adjustHours(1)}
                  >
                    <Plus />
                  </button>
                </div>
              </div>
            </Field>
          </div>

          <fieldset disabled={busy}>
            <legend>
              Intensity{" "}
              <span className="level-current">
                {levels[draft.intensity - 1]}
              </span>
            </legend>
            <div className="level-picker">
              {levels.map((label, i) => (
                <label key={label}>
                  <input
                    type="radio"
                    className="sr-only"
                    name="intensity"
                    value={i + 1}
                    aria-label={label + ", level " + (i + 1)}
                    checked={draft.intensity === i + 1}
                    onChange={() => change("intensity", i + 1)}
                  />
                  <Intensity level={i + 1} />
                </label>
              ))}
            </div>
          </fieldset>

          <Field
            name="challenge"
            label="Today’s challenge"
            count={draft.challenge.trim().length}
            error={errors.challenge}
          >
            <input
              {...inputProps("challenge")}
              type="text"
              placeholder="What was your main challenge?"
            />
          </Field>
          <Field
            name="note"
            label="Personal note"
            count={draft.note.trim().length}
            error={errors.note}
          >
            <textarea
              {...inputProps("note")}
              rows={3}
              placeholder="Add thoughts, wins, or anything worth remembering…"
            />
          </Field>
          {errors.server && (
            <p className="save-error" role="alert">
              <CircleAlert />
              {errors.server}
            </p>
          )}
          <div className="form-footer row-between">
            {success ? (
              <span className="form-state with-icon" role="status">
                <CircleCheck />
                {success}
              </span>
            ) : (
              <span className="save-hint">
                <kbd>Ctrl</kbd> <kbd>Enter</kbd> to save
              </span>
            )}
            <button className="button primary" disabled={busy} type="submit">
              {saving ? <LoaderCircle className="spinner" /> : <Check />}
              {saving
                ? draft.id
                  ? "Updating…"
                  : "Saving…"
                : draft.id
                  ? "Update entry"
                  : "Save entry"}
            </button>
          </div>
        </form>
        <aside
          className="today-aside"
          aria-label="Weekly progress and reflection"
        >
          <WeekSummary today={today} revision={revision} />
          <Reflection onInsert={insertPrompt} disabled={busy} />
        </aside>
      </div>
    </>
  );
}

export default EntryForm;
