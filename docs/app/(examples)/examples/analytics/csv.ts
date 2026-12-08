const escapeCsv = (value: unknown) => {
  const raw = String(value ?? '');
  // Neutralize spreadsheet formula injection: a leading =, +, -, or @ makes
  // Excel/Sheets evaluate the cell as a formula. Prefix text with a single
  // quote so it stays literal. Numbers are left alone, so a negative change
  // still opens as a number.
  const str =
    typeof value === 'string' && /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
};

/** Downloads the rows as a CSV file, the first row being the headers. */
export const downloadCsv = (
  filename: string,
  headers: string[],
  rows: (string | number)[][]
) => {
  const csv = [headers, ...rows]
    .map(row => row.map(escapeCsv).join(','))
    .join('\n');
  const url = URL.createObjectURL(
    new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  // Defer cleanup so Safari has a chance to start the download before the
  // blob URL is revoked.
  setTimeout(() => {
    URL.revokeObjectURL(url);
    link.remove();
  }, 0);
};
