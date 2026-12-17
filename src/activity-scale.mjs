// Shared by the annual map, month calendars and weekly reading summary.
export function activityLevel(milliseconds, pages = 0) {
  const ms = Math.max(0, Number(milliseconds) || 0);
  const p = Math.max(0, Number(pages) || 0);
  if (!ms && !p) return 0;
  const minutes = ms / 60000;
  return minutes < 15 ? 1 : minutes < 30 ? 2 : minutes < 60 ? 3 : minutes < 120 ? 4 : 5;
}
export const activityLabels = [
  'Sem leitura', 'Menos de 15 min', '15–29 min', '30–59 min', '60–119 min', '120 min ou mais',
];
