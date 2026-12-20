export function money(minor, currency = 'INR') {
  return new Intl.NumberFormat('en-IN', { style:'currency', currency, maximumFractionDigits: minor % 100 === 0 ? 0 : 2 }).format(minor / 100);
}
export function dateLabel(date) {
  return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }).format(new Date(date));
}
export function statusLabel(status) {
  return ({ pending:'Needs approval', completed:'Completed', recovered:'Recovered', approved:'Approved', declined:'Declined', requested:'Requested', not_connected:'Not connected', connected:'Connected' })[status] || status;
}
// Spreadsheet formula-injection protection before CSV quoting.
export function csvCell(value) {
  const raw = String(value ?? '');
  const safe = /^[\s]*[=+\-@]|^[\t\r\n]/.test(raw) ? "'" + raw : raw;
  return '"' + safe.replaceAll('"','""') + '"';
}
export function exportActivity(activity) {
  const rows = [['Activity','Details','Outcome','Status','Date'], ...activity.map(a => [a.title,a.description,a.outcome,a.status,a.occurredAt])];
  const csv = rows.map(row => row.map(csvCell).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type:'text/csv;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'bizpilot-activity.csv';
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

