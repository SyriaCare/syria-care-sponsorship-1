import DevelopmentReports from './DevelopmentReports.jsx';

/** Portal Penaja: every report and photo for each sponsored child, read-only. */
export default function SponsorReports({ orphans, onOpen }) {
  if (!orphans.length) return <p className="rounded-lg bg-slate-50 p-4 text-xs text-slate-400">Belum ada anak di bawah tajaan anda.</p>;
  return <div className="max-w-3xl space-y-6">{orphans.map(o => <div key={o.dbId || o.id}>
    <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-sm font-bold">{o.name}</h2><p className="text-[11px] text-slate-400">{o.location || 'Lokasi tidak dinyatakan'}</p></div><button onClick={() => onOpen(o)} className="text-xs font-semibold text-teal-700">Lihat profil {o.name} →</button></div>
    <DevelopmentReports orphan={o} canEdit={false} />
  </div>)}</div>;
}
