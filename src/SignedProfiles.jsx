import { useEffect, useState } from 'react';
import { FileText } from 'lucide-react';
import { longDate } from './consent';
import { fetchSignedConsents } from './dbWrite';

/** Portal Penaja: every child profile this sponsor has signed, including ones no longer sponsored. */
export default function SignedProfiles({ sponsorId, onOpen }) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let cancelled = false;
    fetchSignedConsents(sponsorId)
      .then(next => { if (!cancelled) setRows(next); })
      .catch(err => { if (!cancelled) setError(err.message); });
    return () => { cancelled = true; };
  }, [sponsorId]);

  return <section className="card overflow-hidden">
    <div className="border-b border-slate-100 p-5"><h2 className="text-sm font-bold">Profil Yang Telah Ditandatangani</h2><p className="mt-1 text-xs text-slate-400">Semua surat persetujuan tajaan yang anda tandatangani.</p></div>
    {error ? <p role="alert" className="p-5 text-xs text-red-600">{error}</p>
      : !rows ? <p className="p-5 text-xs text-slate-400">Memuatkan...</p>
        : !rows.length ? <p className="p-5 text-xs text-slate-400">Belum ada profil yang ditandatangani.</p>
          : <ul className="divide-y divide-slate-100">{rows.map(row => <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div><p className="text-sm font-semibold">{row.name || 'Anak yatim'}</p><p className="mt-1 text-[11px] text-slate-400">Ditandatangani {longDate(row.signed_at)}</p></div>
            <button type="button" onClick={() => onOpen(row)} aria-label={`Lihat profil ${row.name}`} className="btn btn-light text-xs"><FileText size={14} />Lihat Profil</button>
          </li>)}</ul>}
  </section>;
}
