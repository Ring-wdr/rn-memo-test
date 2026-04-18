export function formatRelativeDate(isoString: string) {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('ko-KR', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function nowIso() {
  return new Date().toISOString();
}
