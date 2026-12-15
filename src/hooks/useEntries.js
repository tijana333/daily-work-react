import { useEffect, useState } from "react";
import { loadEntries } from "../api/entriesApi";

export function useEntries({
  month,
  year,
  includePrevious = false,
  revision = 0,
} = {}) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);
  const key = [month, year, includePrevious, revision, attempt].join("/");

  useEffect(() => {
    let ignore = false;
    const requests = [loadEntries({ month, year })];
    if (includePrevious) {
      const previous = new Date(year, month - 2, 1);
      requests.push(
        loadEntries({
          month: previous.getMonth() + 1,
          year: previous.getFullYear(),
        }),
      );
    }
    Promise.all(requests)
      .then((responses) => {
        if (ignore) return;
        const entries = responses.flatMap((response) => {
          if (!response.ok || !Array.isArray(response.data?.data)) {
            throw new Error("Could not load entries");
          }
          return response.data.data;
        });
        setResult({ key, entries, status: "ready" });
      })
      .catch(() => {
        if (!ignore) setResult({ key, entries: [], status: "error" });
      });

    return () => {
      ignore = true;
    };
  }, [key, month, year, includePrevious]);

  return {
    ...(result?.key === key ? result : { entries: [], status: "loading" }),
    retry: () => setAttempt((value) => value + 1),
  };
}
