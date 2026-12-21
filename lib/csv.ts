/**
 * Escapes a value for CSV. Prevents spreadsheet formula injection by
 * neutralising cells that start with =, +, -, @, tab or carriage return.
 */
export function csvCell(value: unknown) {
  let text = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}
