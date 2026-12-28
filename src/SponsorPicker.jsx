import { useState } from 'react';

// Padan semua perkataan carian, ikut apa-apa susunan, pada nama, emel atau telefon.
const matches = (sponsor, query) => {
  const text = `${sponsor.name} ${sponsor.email || ''} ${sponsor.phone || ''}`.toLowerCase();
  return query.toLowerCase().split(/\s+/).filter(Boolean).every(word => text.includes(word));
};

export default function SponsorPicker({ sponsors, value, onChange, allowNone = false }) {
  const [query, setQuery] = useState('');
  const found = sponsors.filter(s => matches(s, query));
  // Penaja yang sedang dipilih kekal dalam senarai supaya pilihan tidak bertukar sendiri.
  const selected = sponsors.find(s => s.id === value);
  const shown = selected && !found.includes(selected) ? [selected, ...found] : found;

  return <div className="text-xs font-semibold text-slate-600">
    <label className="block">Cari penaja<input autoFocus type="search" aria-label="Cari penaja" placeholder="Taip nama, emel atau nombor telefon" className="input mt-1.5" value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') e.preventDefault(); }} /></label>
    <label className="mt-3 block">Pilih penaja<select size={8} aria-label="Pilih penaja" className="input mt-1.5" value={value} onChange={e => onChange(e.target.value)}>
      {allowNone && <option value="">Belum ditaja</option>}
      {shown.map(s => <option key={s.id} value={s.id}>{s.name} — {s.type} (RM {s.monthly}/bulan)</option>)}
    </select></label>
    <p className="mt-1.5 font-normal text-slate-400" aria-live="polite">{found.length ? `${found.length} penaja dijumpai` : 'Tiada penaja sepadan.'}</p>
  </div>;
}
