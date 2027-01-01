import { useEffect, useRef } from 'react';

/** Closes a dialog with the Esc key. The calendar popup stops Esc itself, so it closes first. */
export default function useEscape(onClose) {
  const latest = useRef(onClose);
  useEffect(() => { latest.current = onClose; });
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape' && !e.defaultPrevented) latest.current?.(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
}
