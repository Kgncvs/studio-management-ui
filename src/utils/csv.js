// Tabloyu Excel'in Türkçe ayarlarıyla açabildiği CSV metnine çevirir ve indirir.

function cell(value) {
  // Excel Türkçe'de ondalık ayırıcı virgüldür.
  if (typeof value === 'number') return String(value).replace('.', ',');
  let text = String(value ?? '');
  // = + - @ ile başlayan metni Excel formül sayar; başına ' konur.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[";\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function toCsv(rows) {
  return rows.map((row) => row.map(cell).join(';')).join('\r\n');
}

export function downloadCsv(fileName, rows) {
  // Baştaki BOM karakteri Excel'in ğ, ş, ı harflerini doğru okumasını sağlar.
  const url = URL.createObjectURL(new Blob(['\ufeff', toCsv(rows)], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
