import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { TODAY } from '../domain';

const MONTHS = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
const SHORT = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];
const WEEKDAYS = [['Is', 'Isnin'], ['Se', 'Selasa'], ['Ra', 'Rabu'], ['Kh', 'Khamis'], ['Ju', 'Jumaat'], ['Sa', 'Sabtu'], ['Ah', 'Ahad']];
const pad = n => String(n).padStart(2, '0');
const isoDay = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toDate = iso => { const [y, m, d = 1] = iso.split('-').map(Number); return new Date(y, m - 1, d); };

export const dateText = iso => (iso ? `${Number(iso.slice(8, 10))} ${SHORT[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}` : '');
export const monthText = iso => (iso ? `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}` : '');

/** The popup calendar: a day grid, or a month grid when `mode` is "month". Values are ISO strings (YYYY-MM-DD / YYYY-MM). */
function Calendar({ mode, value, min = '', max = '', clearable, onPick, onClose, anchor, label }) {
  const byMonth = mode === 'month';
  const now = byMonth ? TODAY.slice(0, 7) : TODAY;
  const allowed = iso => (!min || iso >= min) && (!max || iso <= max);
  const start = value || (allowed(now) ? now : max && now > max ? max : min);
  const [cursor, setCursor] = useState(start);
  const box = useRef(null);
  const moveFocus = useRef(true);
  const [place, setPlace] = useState(null);
  const year = Number(cursor.slice(0, 4));
  const month = Number(cursor.slice(5, 7)) - 1;

  // Below the field when it fits, otherwise above; a sheet at the bottom on narrow phones.
  useLayoutEffect(() => {
    const position = () => {
      const el = box.current;
      const field = anchor.current;
      if (!el || !field) return;
      if (window.innerWidth < 480) { setPlace({ left: 8, right: 8, bottom: 8 }); return; }
      const a = field.getBoundingClientRect();
      const { offsetWidth: w, offsetHeight: h } = el;
      const below = a.bottom + 6 + h <= window.innerHeight - 8;
      const top = below ? a.bottom + 6 : Math.max(8, a.top - h - 6);
      setPlace({ top, left: Math.max(8, Math.min(a.left, window.innerWidth - w - 8)), width: 304 });
    };
    position();
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    return () => { window.removeEventListener('resize', position); window.removeEventListener('scroll', position, true); };
  }, [anchor]);

  useEffect(() => {
    const onDown = e => { if (!box.current?.contains(e.target) && !anchor.current?.contains(e.target)) onClose(false); };
    // Capture phase, so Escape closes only the calendar and not the dialog behind it.
    const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); onClose(true); } };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey, true);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey, true); };
  }, [anchor, onClose]);

  useEffect(() => {
    if (!place || !moveFocus.current) return;
    moveFocus.current = false;
    box.current?.querySelector(`[data-iso="${cursor}"]`)?.focus();
  }, [place, cursor]);

  const shift = (months, days = 0) => {
    const d = toDate(cursor);
    const day = d.getDate();
    if (months) { d.setDate(1); d.setMonth(d.getMonth() + months); d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); }
    d.setDate(d.getDate() + days);
    setCursor(byMonth ? isoDay(d).slice(0, 7) : isoDay(d));
  };
  const onGridKey = e => {
    const step = byMonth
      ? { ArrowLeft: [-1], ArrowRight: [1], ArrowUp: [-3], ArrowDown: [3] }
      : { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [0, -7], ArrowDown: [0, 7], PageUp: [-1], PageDown: [1] };
    if (!step[e.key]) return;
    e.preventDefault();
    moveFocus.current = true;
    shift(...step[e.key]);
  };

  const first = Number(min.slice(0, 4)) || Math.min(2000, year);
  const last = Number(max.slice(0, 4)) || Math.max(Number(TODAY.slice(0, 4)) + 10, year);
  const years = Array.from({ length: last - first + 1 }, (_, i) => first + i);
  const lead = (new Date(year, month, 1).getDay() + 6) % 7;
  const cells = byMonth
    ? SHORT.map((name, i) => ({ iso: `${year}-${pad(i + 1)}`, text: name, full: `${MONTHS[i]} ${year}` }))
    : Array.from({ length: new Date(year, month + 1, 0).getDate() }, (_, i) => ({ iso: `${year}-${pad(month + 1)}-${pad(i + 1)}`, text: i + 1, full: `${i + 1} ${MONTHS[month]} ${year}` }));
  const arrow = 'grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-500 hover:bg-slate-100';
  const select = 'rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-[13px] font-semibold text-slate-700';

  return createPortal(<div ref={box} data-date-popup role="dialog" aria-label={label} style={place || { top: 0, left: 0, width: 304, visibility: 'hidden' }}
    className="fixed z-[100] rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_20px_50px_-12px_rgba(15,23,42,.35)]">
    <div className="flex items-center gap-1.5">
      <button type="button" className={arrow} aria-label={byMonth ? 'Tahun sebelumnya' : 'Bulan sebelumnya'} onClick={() => shift(byMonth ? -12 : -1)}><ChevronLeft size={16} /></button>
      <div className="flex flex-1 justify-center gap-1.5">
        {!byMonth && <select aria-label="Pilih bulan kalendar" className={select} value={month} onChange={e => shift(Number(e.target.value) - month)}>{MONTHS.map((name, i) => <option key={name} value={i}>{name}</option>)}</select>}
        <select aria-label="Pilih tahun kalendar" className={select} value={year} onChange={e => shift((Number(e.target.value) - year) * 12)}>{years.map(y => <option key={y}>{y}</option>)}</select>
      </div>
      <button type="button" className={arrow} aria-label={byMonth ? 'Tahun seterusnya' : 'Bulan seterusnya'} onClick={() => shift(byMonth ? 12 : 1)}><ChevronRight size={16} /></button>
    </div>
    {!byMonth && <div className="mt-2 grid grid-cols-7 text-center text-[11px] font-semibold text-slate-400">{WEEKDAYS.map(([short, full]) => <abbr key={full} title={full} className="py-1 no-underline">{short}</abbr>)}</div>}
    <div className={`mt-1 grid gap-1 ${byMonth ? 'grid-cols-3' : 'grid-cols-7'}`} onKeyDown={onGridKey}>
      {!byMonth && Array.from({ length: lead }, (_, i) => <span key={`lead-${i}`} />)}
      {cells.map(c => {
        const selected = c.iso === value;
        const disabled = !allowed(c.iso);
        return <button key={c.iso} type="button" data-iso={c.iso} disabled={disabled} tabIndex={c.iso === cursor ? 0 : -1} aria-label={c.full} aria-pressed={selected} aria-current={c.iso === now ? 'date' : undefined}
          onClick={() => onPick(c.iso)}
          className={`${byMonth ? 'py-3' : 'h-9'} rounded-lg text-[13px] transition disabled:cursor-not-allowed disabled:text-slate-300 ${selected ? 'bg-[#135d6f] font-bold text-white' : c.iso === now ? 'font-bold text-teal-700 ring-1 ring-inset ring-teal-300 enabled:hover:bg-teal-50' : 'text-slate-700 enabled:hover:bg-slate-100'}`}>{c.text}</button>;
      })}
    </div>
    <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2 text-xs font-semibold">
      {clearable ? <button type="button" className="rounded-lg px-2 py-1.5 text-slate-500 hover:bg-slate-100" onClick={() => onPick('')}>Kosongkan</button> : <span />}
      <button type="button" disabled={!allowed(now)} className="rounded-lg px-2 py-1.5 text-teal-700 hover:bg-teal-50 disabled:text-slate-300" onClick={() => onPick(now)}>{byMonth ? 'Bulan ini' : 'Hari ini'}</button>
    </div>
  </div>, document.body);
}

/**
 * A field that opens the calendar above. `onChange` receives the ISO value.
 * The hidden input carries the value for the form's own "required" check and keeps the field's accessible name.
 */
function PickerField({ mode, value = '', onChange, min, max, required = false, disabled = false, className = 'input', 'aria-label': label }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef(null);
  const text = mode === 'month' ? monthText(value) : dateText(value);
  const empty = mode === 'month' ? 'Pilih bulan' : 'Pilih tarikh';
  const close = useCallback(refocus => { setOpen(false); if (refocus) trigger.current?.focus(); }, []);
  const pick = next => { close(true); if (next !== value) onChange(next); };
  return <span className="relative block">
    <button ref={trigger} type="button" disabled={disabled} onClick={() => setOpen(o => !o)} aria-haspopup="dialog" aria-expanded={open} aria-label={`${label || empty}: ${text || 'belum dipilih'}`}
      className={`${className} flex min-w-[9.5rem] items-center justify-between gap-2 text-left font-medium disabled:cursor-not-allowed disabled:opacity-50 ${open ? '!border-teal-400 ring-2 ring-teal-100' : ''}`}>
      <span className={`whitespace-nowrap ${text ? '' : 'text-slate-400'}`}>{text || empty}</span>
      <CalendarDays size={15} className="shrink-0 text-slate-400" />
    </button>
    <input type={mode} aria-label={label} aria-hidden="true" tabIndex={-1} value={value} min={min} max={max} required={required} disabled={disabled} onChange={e => onChange(e.target.value)} className="pointer-events-none absolute bottom-0 left-1/2 h-px w-px opacity-0" />
    {open && <Calendar mode={mode} value={value} min={min} max={max} clearable={mode === 'date' && !required} label={label || empty} anchor={trigger} onPick={pick} onClose={close} />}
  </span>;
}

export const DateField = props => <PickerField mode="date" {...props} />;
export const MonthField = props => <PickerField mode="month" {...props} />;
