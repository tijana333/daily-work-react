import { useState } from "react";
import {
  CalendarDays,
  Clock3,
  LoaderCircle,
  Pencil,
  Trash2,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { parseLocalDate } from "../../utils/dates";
import Dialog from "../shared/Dialog";
import Intensity from "../shared/Intensity";
import "./EntryModal.css";

export default function EntryModal({
  entry,
  confirm,
  onClose,
  onEdit,
  onDelete,
}) {
  const {
    journal: { deleteEntry },
  } = useAuth();
  const [deleting, setDeleting] = useState(confirm);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const date = parseLocalDate(entry.date).toLocaleDateString("en-US", {
    dateStyle: "full",
  });

  async function handleDelete() {
    setBusy(true);
    setError(false);
    try {
      const response = await deleteEntry(entry._id);
      if (!response.ok) throw new Error();
      onDelete();
    } catch {
      setError(true);
      setBusy(false);
    }
  }

  if (deleting) {
    return (
      <Dialog key="confirm" title="Delete entry?" busy={busy} onClose={onClose}>
        <h2>Delete entry?</h2>
        <p className="delete-copy">
          The entry for <strong>{date}</strong> will be permanently deleted.
          This can’t be undone.
        </p>
        {error && (
          <p className="error-text" role="alert">
            Couldn’t delete the entry. Please try again.
          </p>
        )}
        <div className="dialog-actions">
          <button
            className="button"
            disabled={busy}
            onClick={confirm ? onClose : () => setDeleting(false)}
          >
            Cancel
          </button>
          <button
            className="button danger"
            disabled={busy}
            onClick={handleDelete}
          >
            {busy ? <LoaderCircle className="spinner" /> : <Trash2 />}
            {busy ? "Deleting…" : "Delete entry"}
          </button>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog title="Entry details" onClose={onClose}>
      <h2>Entry details</h2>
      <time className="detail-date with-icon" dateTime={entry.date}>
        <CalendarDays />
        {date}
      </time>
      <dl className="entry-details">
        <div>
          <dt>Hours worked</dt>
          <dd className="with-icon">
            <Clock3 />
            {entry.hours}h
          </dd>
        </div>
        <div>
          <dt>Intensity</dt>
          <dd>
            <Intensity level={entry.intensity} />
          </dd>
        </div>
        <div>
          <dt>Day’s challenge</dt>
          <dd>{entry.challenge}</dd>
        </div>
        <div>
          <dt>Personal note</dt>
          <dd>{entry.note || "No note added."}</dd>
        </div>
      </dl>
      <div className="dialog-actions">
        <button className="button delete" onClick={() => setDeleting(true)}>
          <Trash2 />
          Delete
        </button>
        <button className="button primary" onClick={onEdit}>
          <Pencil />
          Edit entry
        </button>
      </div>
    </Dialog>
  );
}
