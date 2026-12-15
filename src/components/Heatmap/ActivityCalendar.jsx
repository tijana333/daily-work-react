import { useEffect, useState } from "react";
import { levels } from "../../utils/entries";
import { parseLocalDate, toLocalDateString } from "../../utils/dates";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function Day({ date, entry, column, today, loading, activeDay, onShow }) {
  const iso = toLocalDateString(date);
  const label = date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const number = date.getDate();
  const visible = activeDay === number;
  const show = () => onShow(number);
  const hide = () => onShow((current) => (current === number ? null : current));
  /** @type {React.HTMLAttributes<HTMLElement>} */
  const props = {
    className: "calendar-day" + (loading ? " skeleton" : ""),
    "aria-current": iso === today ? "date" : undefined,
    style: number === 1 ? { gridColumnStart: column + 1 } : undefined,
  };

  if (!entry) {
    return (
      <time
        {...props}
        dateTime={iso}
        data-future={iso > today}
        aria-label={label}
      >
        {number}
      </time>
    );
  }

  const intensity =
    levels[entry.intensity - 1] + " · " + entry.intensity + "/5";
  return (
    <button
      {...props}
      data-level={entry.intensity}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") show();
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") hide();
      }}
      onFocus={show}
      onBlur={hide}
      onClick={(event) => {
        event.currentTarget.focus({ preventScroll: true });
        show();
      }}
    >
      {number}
      <span className="sr-only">
        {" "}
        {date.toLocaleDateString("en-US", {
          month: "long",
          year: "numeric",
        })}, {entry.hours} hours, {intensity}
      </span>
      <span className="day-hours" aria-hidden="true">
        {entry.hours}h
      </span>
      {visible && (
        <span
          className="day-tooltip"
          role="tooltip"
          aria-hidden="true"
          data-position={column < 2 ? "start" : column > 4 ? "end" : "middle"}
        >
          <strong>{label}</strong>
          <span>
            {entry.hours}h · {intensity}
          </span>
        </span>
      )}
    </button>
  );
}

export default function ActivityCalendar({ month, entries, today, loading }) {
  const [activeDay, setActiveDay] = useState(null);

  useEffect(() => {
    function dismiss(event) {
      if (event.key === "Escape") setActiveDay(null);
    }
    window.addEventListener("keydown", dismiss);
    return () => window.removeEventListener("keydown", dismiss);
  }, []);

  const year = month.getFullYear();
  const index = month.getMonth();
  const start = (new Date(year, index, 1).getDay() + 6) % 7;
  const size = new Date(year, index + 1, 0).getDate();
  const byDay = new Map(
    entries.map((entry) => [parseLocalDate(entry.date).getDate(), entry]),
  );

  return (
    <>
      <div className="calendar">
        {weekdays.map((name) => (
          <span className="weekday" key={name}>
            {name}
          </span>
        ))}
        {Array.from({ length: size }, (_, i) => (
          <Day
            key={i}
            activeDay={activeDay}
            onShow={setActiveDay}
            date={new Date(year, index, i + 1)}
            entry={byDay.get(i + 1)}
            column={(i + start) % 7}
            today={today}
            loading={loading}
          />
        ))}
      </div>
      <div className="legend">
        <span>Intensity</span>
        {levels.map((level, i) => (
          <span key={level}>
            <i data-level={i + 1} />
            {level}
          </span>
        ))}
      </div>
    </>
  );
}
