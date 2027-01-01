// CSV import over an existing child: a blank or missing cell must never wipe what the system already holds.
const KEEP_EXISTING = ['monthlyAmount', 'ledger', 'update', 'photo', 'color', 'guardian', 'school'];

export function mergeCsvRecord(existing, record, ngos = []) {
  if (!existing) return record;
  const filled = Object.fromEntries(Object.entries(record).filter(([key, value]) => value !== '' && value != null && !KEEP_EXISTING.includes(key)));
  const next = { ...existing, ...filled };
  // A different NGO name in the file moves the link too (otherwise the old link would keep the old NGO).
  if (filled.ngo && filled.ngo.toUpperCase() !== String(existing.ngo || '').toUpperCase()) {
    const key = filled.ngo.toUpperCase();
    const match = ngos.find(n => n.code.toUpperCase() === key || n.name.toUpperCase() === key);
    if (match?.id !== existing.ngoId) next.ngoId = match?.id || null;
  }
  return next;
}
