import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useLang } from '../lib/i18n';
import { label, sizeLabel } from '../lib/format';
import { tileDataUrl } from '../lib/textures';
import { fileUrl } from '../api';

/** Search icon in the header that opens a search bar with live suggestions. */
export default function HeaderSearch() {
  const { t } = useLang();
  const nav = useNavigate();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [hits, setHits] = useState([]);
  const input = useRef();

  useEffect(() => setOpen(false), [loc.pathname, loc.search]);
  useEffect(() => { if (open) setTimeout(() => input.current?.focus(), 50); else { setQ(''); setHits([]); } }, [open]);
  useEffect(() => {
    if (!q.trim()) return setHits([]);
    const tm = setTimeout(() => api(`/products?limit=5&search=${encodeURIComponent(q.trim())}`).then((r) => setHits(r.data)).catch(() => {}), 200);
    return () => clearTimeout(tm);
  }, [q]);
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, []);

  const submit = (e) => { e.preventDefault(); if (q.trim()) nav(`/products?search=${encodeURIComponent(q.trim())}`); };

  return (
    <>
      <button className="icon-btn" aria-label={t('search')} onClick={() => setOpen(!open)}>
        {open ? <span className="x">×</span> : (
          <svg viewBox="0 0 24 24" width="18" height="18"><path fill="none" stroke="currentColor" strokeWidth="1.8" d="m21 21-4.3-4.3M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z"/></svg>
        )}
      </button>
      {open && (
        <div className="hsearch">
          <form onSubmit={submit} className="hsearch-bar">
            <svg viewBox="0 0 24 24" width="20" height="20"><path fill="none" stroke="currentColor" strokeWidth="1.8" d="m21 21-4.3-4.3M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z"/></svg>
            <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search_ph')} />
            <button className="btn small">{t('search')}</button>
          </form>
          {hits.length > 0 && (
            <ul className="hsearch-hits">
              {hits.map((p) => (
                <li key={p.id}><Link to={`/products/${p.slug}`}>
                  <i style={{ backgroundImage: `url(${p.cover_image ? fileUrl(p.cover_image) : tileDataUrl(p, 120)})` }} />
                  <span><b dir="ltr">{label(p.model)}</b> {label(p.color)}</span><small>{sizeLabel(p.size)} · {label(p.effect)}</small>
                </Link></li>
              ))}
            </ul>
          )}
        </div>
      )}
    </>
  );
}
