export function isToday(timestamp) {
  if (!timestamp) return false;

  const now = new Date();
  const date = new Date(timestamp);

  return (
    now.getDate() === date.getDate() &&
    now.getMonth() === date.getMonth() &&
    now.getFullYear() === date.getFullYear()
  );
}
