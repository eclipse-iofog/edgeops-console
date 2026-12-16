/**
 * Turn a Controller status value (RUNNING, NOT_PROVISIONED, ...) into UI text
 * ("Running", "Not provisioned"). The raw value stays the key for colours and filters.
 */
export function formatStatusLabel(status: string | null | undefined): string {
  if (!status) return "Unknown";
  const words = String(status).trim().replace(/[_-]+/g, " ").toLowerCase();
  if (!words) return "Unknown";
  return words.charAt(0).toUpperCase() + words.slice(1);
}
