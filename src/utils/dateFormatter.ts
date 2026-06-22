export function formatDateBR(isoDate: string): string {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-');
  if (!year || !month || !day) return isoDate;
  return `${day}/${month}/${year}`;
}

export function formatDateLong(isoDate: string): string {
  if (!isoDate) return '';
  const months = [
    'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
    'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
  ];
  const [year, month, day] = isoDate.split('-');
  if (!year || !month || !day) return isoDate;
  const monthName = months[parseInt(month) - 1] ?? month;
  return `${parseInt(day)} de ${monthName} de ${year}`;
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}
