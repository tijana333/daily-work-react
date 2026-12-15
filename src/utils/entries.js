export const levels = ["Light", "Easy", "Moderate", "Intense", "Maximum"];

export function summarize(entries) {
  const totalHours = entries.reduce(
    (sum, entry) => sum + Number(entry.hours),
    0,
  );
  const daysLogged = entries.length;
  const intensity = entries.reduce(
    (sum, entry) => sum + Number(entry.intensity),
    0,
  );
  const averageIntensity = daysLogged ? (intensity / daysLogged).toFixed(1) : 0;
  return { totalHours, daysLogged, averageIntensity };
}
