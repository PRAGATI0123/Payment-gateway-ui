// "2026-12-16T13:02:33.310Z" -> "16 Dec 2026, 6:32 pm" (in the user's time zone)
export function formatDateTime(isoString: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(isoString));
}
