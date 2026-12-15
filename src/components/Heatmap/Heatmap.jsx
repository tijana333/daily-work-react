import { useState } from "react";
import {
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Signal,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useEntries } from "../../hooks/useEntries";
import { summarize } from "../../utils/entries";
import { getTodayDate } from "../../utils/dates";
import PageHeader from "../shared/PageHeader";
import LoadError from "../shared/LoadError";
import ActivityCalendar from "./ActivityCalendar";
import "./Heatmap.css";

function MonthPicker({ month, onChange }) {
  function shift(offset) {
    onChange(new Date(month.getFullYear(), month.getMonth() + offset, 1));
  }

  return (
    <div className="month-picker panel">
      <button
        className="icon-button"
        aria-label="Previous month"
        onClick={() => shift(-1)}
      >
        <ChevronLeft />
      </button>
      <span aria-live="polite">
        {month.toLocaleString("en-US", { month: "long", year: "numeric" })}
      </span>
      <button
        className="icon-button"
        aria-label="Next month"
        onClick={() => shift(1)}
      >
        <ChevronRight />
      </button>
    </div>
  );
}

function Statistics({ entries, loading }) {
  const { totalHours, daysLogged, averageIntensity } = summarize(entries);
  const metrics = [
    { label: "Total hours", value: totalHours, suffix: "h", icon: Clock3 },
    { label: "Days logged", value: daysLogged, icon: CalendarCheck },
    {
      label: "Average intensity",
      value: averageIntensity,
      suffix: " / 5",
      icon: Signal,
    },
  ];

  return (
    <dl className="metrics">
      {metrics.map(({ label, value, suffix, icon: Icon }) => (
        <div className="panel metric" key={label}>
          <dt>
            <span>
              <Icon />
            </span>
            {label}
          </dt>
          <dd>
            {loading ? (
              <span className="skeleton" />
            ) : (
              <>
                {value}
                <span>{suffix}</span>
              </>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default function Heatmap() {
  const [month, setMonth] = useState(() => new Date());
  const { entries, status, retry } = useEntries({
    month: month.getMonth() + 1,
    year: month.getFullYear(),
  });
  const loading = status === "loading";
  const current = new Date();
  const isCurrent =
    month.getMonth() === current.getMonth() &&
    month.getFullYear() === current.getFullYear();

  return (
    <>
      <PageHeader
        title="Overview"
        description="Your hours and work intensity by month."
      >
        <MonthPicker month={month} onChange={setMonth} />
      </PageHeader>
      {status === "error" ? (
        <div className="panel">
          <LoadError retry={retry} />
        </div>
      ) : (
        <section aria-label="Monthly activity" aria-busy={loading}>
          {loading && (
            <span role="status" className="sr-only">
              Loading activity…
            </span>
          )}
          <Statistics entries={entries} loading={loading} />
          <div className="panel activity">
            <div className="row-between">
              <h2>Activity heatmap</h2>
              {!isCurrent && (
                <button className="link" onClick={() => setMonth(current)}>
                  This month
                </button>
              )}
            </div>
            <ActivityCalendar
              key={month.getTime()}
              month={month}
              entries={entries}
              today={getTodayDate()}
              loading={loading}
            />
            {!loading && !entries.length && (
              <div className="calendar-empty">
                <p>
                  No entries for{" "}
                  {month.toLocaleString("en-US", { month: "long" })}.
                </p>
                {isCurrent && (
                  <Link to="/" className="link">
                    Log an entry
                  </Link>
                )}
              </div>
            )}
          </div>
        </section>
      )}
    </>
  );
}
