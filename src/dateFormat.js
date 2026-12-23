export function formatDateVN(isoDate) {
  const parts = String(isoDate).split('-');
  if (parts.length !== 3) {
    return isoDate;
  }
  const [year, month, day] = parts;
  return `${day}/${month}/${year}`;
}
