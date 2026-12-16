// A separate adapter, with no network dependency or fallback to account data.
const key = "daily-work.demo.v1";
export function inDemo() {
  try {
    return sessionStorage.getItem(key) !== null;
  } catch {
    return false;
  }
}
export function startDemo() {
  sessionStorage.setItem(key, "[]");
}
export function endDemo() {
  sessionStorage.removeItem(key);
}

function read() {
  const entries = JSON.parse(sessionStorage.getItem(key));
  if (!Array.isArray(entries)) throw new Error("Demo unavailable");
  return entries;
}
function result(status, data) {
  return { status, ok: status < 400, data: { data } };
}
function save(entries) {
  sessionStorage.setItem(key, JSON.stringify(entries));
}
export const demoApi = {
  /** @param {{month?:number,year?:number}} [filters] */
  async loadEntries({ month, year } = {}) {
    const prefix =
      month && year ? year + "-" + String(month).padStart(2, "0") + "-" : "";
    return result(
      200,
      read()
        .filter((row) => row.date.startsWith(prefix))
        .sort((a, b) => b.date.localeCompare(a.date)),
    );
  },
  async loadEntryByDate(date) {
    return result(
      200,
      read().filter((row) => row.date === date),
    );
  },
  async submitEntry(entry) {
    const rows = read();
    if (rows.some((row) => row.date === entry.date)) return result(409);
    const created = { ...entry, _id: crypto.randomUUID() };
    save([...rows, created]);
    return result(201, created);
  },
  async updateEntry(id, entry) {
    const rows = read();
    const index = rows.findIndex((row) => row._id === id);
    if (index === -1) return result(404);
    if (rows.some((row) => row.date === entry.date && row._id !== id))
      return result(409);
    rows[index] = { ...entry, _id: id };
    save(rows);
    return result(200, rows[index]);
  },
  async deleteEntry(id) {
    const rows = read();
    const remaining = rows.filter((row) => row._id !== id);
    if (remaining.length === rows.length) return result(404);
    save(remaining);
    return result(200, null);
  },
};
