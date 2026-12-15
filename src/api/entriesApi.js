import { request } from "./request.js";

export function entriesApi(onExpired) {
  async function journal(path = "", method, body) {
    const response = await request("entries" + path, method, body);
    if (response.status === 401) onExpired();
    return response;
  }
  return {
    /** @param {{month?:number,year?:number}} [filters] */
    loadEntries: ({ month, year } = {}) =>
      journal(month && year ? `?month=${month}&year=${year}` : ""),
    loadEntryByDate: (date) => journal("?date=" + encodeURIComponent(date)),
    submitEntry: (entry) => journal("", "POST", entry),
    updateEntry: (id, entry) =>
      journal("/" + encodeURIComponent(id), "PUT", entry),
    deleteEntry: (id) => journal("/" + encodeURIComponent(id), "DELETE"),
  };
}
