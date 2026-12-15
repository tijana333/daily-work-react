import { ArrowRight, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import { useEntries } from "../../hooks/useEntries";
import { parseLocalDate, toLocalDateString } from "../../utils/dates";
import { summarize } from "../../utils/entries";
import dawn from "../../assets/dawn.webp";

function weekDays(date) {
  const offset = (date.getDay() + 6) % 7;
  return Array.from(
    { length: 7 },
    (_, index) =>
      new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate() - offset + index,
      ),
  );
}

export default function WeekSummary({ today, revision }) {
  const date = parseLocalDate(today);
  const days = weekDays(date);
  const { entries, status, retry } = useEntries({
    month: date.getMonth() + 1,
    year: date.getFullYear(),
    includePrevious: days[0].getMonth() !== date.getMonth(),
    revision,
  });
  const dates = days.map(toLocalDateString);
  const week = entries.filter((entry) =>
    dates.includes(entry.date.slice(0, 10)),
  );
  const { daysLogged, totalHours } = summarize(week);
  const range = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  });

  return (
    <section className="panel week">
      <img src={dawn} width="1080" height="360" alt="" />
      <div className="week-body">
        <div className="row-between">
          <h2>This week</h2>
          <span>{range.formatRange(days[0], days[6])}</span>
        </div>
        {status === "error" ? (
          <div className="week-error" role="alert">
            <p>Couldn’t load this week’s hours.</p>
            <button className="link" onClick={retry}>
              <RefreshCw />
              Retry
            </button>
          </div>
        ) : (
          <div aria-busy={status === "loading"}>
            <ol className="week-days">
              {days.map((day, i) => {
                const logged = week.some((entry) =>
                  entry.date.startsWith(dates[i]),
                );
                return (
                  <li key={dates[i]} className={logged ? "logged" : ""}>
                    <span>
                      {day.toLocaleDateString("en-US", { weekday: "narrow" })}
                    </span>
                    <time
                      dateTime={dates[i]}
                      aria-current={dates[i] === today ? "date" : undefined}
                    >
                      {day.getDate()}
                    </time>
                    {logged && <span className="sr-only">Logged</span>}
                  </li>
                );
              })}
            </ol>
            <dl className="week-stats">
              <div>
                <dt>Hours worked</dt>
                <dd>{status === "loading" ? "—" : totalHours + "h"}</dd>
              </div>
              <div>
                <dt>Days logged</dt>
                <dd>
                  {status === "loading" ? "—" : daysLogged} <span>/ 7</span>
                </dd>
              </div>
            </dl>
          </div>
        )}
        <Link className="link" to="/overview">
          View overview <ArrowRight />
        </Link>
      </div>
    </section>
  );
}
