const escapeCsv = (value: unknown) => {
  const str = String(value ?? '');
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
