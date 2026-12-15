import { Clock3, Pencil, Trash2 } from "lucide-react";
import { parseLocalDate } from "../../utils/dates";
import Intensity from "../shared/Intensity";

export default function EntryCard({ entry, onOpen, onEdit, onDelete }) {
  const day = parseLocalDate(entry.date);
  const date = day.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return (
    <li className="entry-card">
      <button className="entry-open" onClick={onOpen}>
        <time dateTime={entry.date}>
          {date}
          <span>{day.toLocaleDateString("en-US", { weekday: "long" })}</span>
        </time>
        <span className="entry-summary">
          <strong>{entry.challenge}</strong>
          {entry.note && <span>{entry.note}</span>}
        </span>
        <span className="entry-hours">
          <Clock3 />
          {entry.hours}h
        </span>
        <Intensity level={entry.intensity} />
      </button>
      <div className="entry-actions">
        <button
          className="icon-button"
          onClick={onEdit}
          aria-label={"Edit " + date}
          title="Edit entry"
        >
          <Pencil />
        </button>
        <button
          className="icon-button delete"
          onClick={onDelete}
          aria-label={"Delete " + date}
          title="Delete entry"
        >
          <Trash2 />
        </button>
      </div>
    </li>
  );
}
