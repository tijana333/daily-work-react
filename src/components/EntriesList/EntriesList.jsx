import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDownUp,
  ChevronDown,
  NotebookPen,
  Plus,
  Search,
  SearchX,
} from "lucide-react";
import { useEntries } from "../../hooks/useEntries";
import PageHeader from "../shared/PageHeader";
import LoadError from "../shared/LoadError";
import EntryCard from "../EntryCard/EntryCard";
import EntryModal from "../EntryModal/EntryModal";
import "./EntriesList.css";

function EmptyEntries({ searching, clear }) {
  return (
    <div className="empty-state" role="status">
      <div className="empty-art">
        {searching ? <SearchX /> : <NotebookPen />}
      </div>
      <h2>{searching ? "No matching entries" : "No entries yet"}</h2>
      <p>
        {searching
          ? "Try a different keyword or change the date range."
          : "Your logged work will appear here."}
      </p>
      {searching ? (
        <button className="button" onClick={clear}>
          Clear search
        </button>
      ) : (
        <Link className="button primary" to="/">
          <Plus />
          Log an entry
        </Link>
      )}
    </div>
  );
}

function LoadingEntries() {
  return (
    <div role="status" className="entry-loading">
      <span className="sr-only">Loading entries…</span>
      {[1, 2, 3, 4].map((row) => (
        <div key={row}>
          <span className="skeleton" />
          <span className="skeleton" />
          <span className="skeleton" />
        </div>
      ))}
    </div>
  );
}

export default function EntriesList({ onEdit }) {
  const rangeControl = useRef(null);
  const [view, setView] = useState("month");
  const [order, setOrder] = useState("newest");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [deleted, setDeleted] = useState(false);
  const now = new Date();
  const { entries, status, retry } = useEntries(
    view === "month"
      ? { year: now.getFullYear(), month: now.getMonth() + 1 }
      : {},
  );

  const search = query.trim().toLowerCase();
  const results = entries
    .filter((entry) =>
      [entry.date, entry.challenge, entry.note].some((value) =>
        value?.toLowerCase().includes(search),
      ),
    )
    .sort((a, b) => {
      const newest = b.date.localeCompare(a.date);
      if (order === "oldest") return -newest;
      if (order === "hours" || order === "intensity")
        return b[order] - a[order] || newest;
      return newest;
    });

  function showEntry(entry, confirm = false) {
    setDeleted(false);
    setSelected({ entry, confirm });
  }

  useEffect(() => {
    if (deleted) rangeControl.current.focus();
  }, [deleted]);

  function handleDeleted() {
    setSelected(null);
    setDeleted(true);

    retry();
  }

  return (
    <>
      <PageHeader
        title="Entries"
        description="Review and manage your work history."
      >
        {entries.length > 0 && (
          <Link className="button primary" to="/">
            <Plus />
            Log an entry
          </Link>
        )}
      </PageHeader>
      <section className="panel history" aria-label="Work entries">
        <div className="history-controls">
          <div className="date-range" role="group" aria-label="Date range">
            {["month", "all"].map((range) => (
              <button
                key={range}
                ref={range === view ? rangeControl : null}
                aria-pressed={view === range}
                onClick={() => {
                  setView(range);
                  setDeleted(false);
                }}
              >
                {range === "month" ? "This month" : "All entries"}
              </button>
            ))}
          </div>
          <label className="history-search">
            <Search />
            <input
              type="search"
              value={query}
              placeholder="Search entries"
              aria-label="Search entries"
              onChange={(event) => {
                setQuery(event.target.value);
                setDeleted(false);
              }}
            />
          </label>
          <label className="history-sort">
            <ArrowDownUp />
            <select
              aria-label="Sort entries"
              value={order}
              onChange={(event) => setOrder(event.target.value)}
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="hours">Most hours</option>
              <option value="intensity">Most intense</option>
            </select>
            <ChevronDown />
          </label>
        </div>

        {deleted && (
          <p role="status" className="deleted">
            Entry deleted.
          </p>
        )}
        {status === "loading" && <LoadingEntries />}
        {status === "error" && <LoadError retry={retry} />}
        {status === "ready" &&
          (results.length ? (
            <>
              <div className="entry-labels" aria-hidden="true">
                <span>Date</span>
                <span>Challenge</span>
                <span>Hours</span>
                <span>Intensity</span>
                <span>Actions</span>
              </div>
              <ul className="entry-list">
                {results.map((entry) => (
                  <EntryCard
                    key={entry._id}
                    entry={entry}
                    onOpen={() => showEntry(entry)}
                    onEdit={() => onEdit(entry)}
                    onDelete={() => showEntry(entry, true)}
                  />
                ))}
              </ul>
            </>
          ) : (
            <EmptyEntries
              searching={Boolean(search)}
              clear={() => setQuery("")}
            />
          ))}
      </section>
      {selected && (
        <EntryModal
          entry={selected.entry}
          confirm={selected.confirm}
          onDelete={handleDeleted}
          onEdit={() => onEdit(selected.entry)}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}
