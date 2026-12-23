// Satırları Excel'in açabildiği CSV dosyası olarak indirir.
function toCell(value) {
  let text = String(value ?? '');
  // = + - @ ile başlayan metni Excel formül sanmasın.
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export function downloadCsv(fileName, rows) {
  const text = rows.map((row) => row.map(toCell).join(';')).join('\r\n');
  // Baştaki \uFEFF, Türkçe karakterlerin Excel'de doğru görünmesini sağlar.
  const url = URL.createObjectURL(new Blob(['\uFEFF' + text], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
