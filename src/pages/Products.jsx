import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import TileCard from '../components/TileCard';
import { finishLabel, label, sizeLabel } from '../lib/format';
import { colorHex } from '../lib/textures';

const GROUPS = [
  ['effect', 'Effect', label],
  ['size', 'Size', sizeLabel],
  ['color', 'Colour', label],
  ['finish', 'Finish', finishLabel],
  ['roughness', 'Slip resistance', (v) => v],
  ['model', 'Series', label],
];

export default function Products() {
  const [params, setParams] = useSearchParams();
  const [filters, setFilters] = useState({});
  const [res, setRes] = useState({ data: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const [search, setSearch] = useState(params.get('search') || '');

  useEffect(() => { api('/products/filters').then(setFilters).catch(() => {}); }, []);

  const query = params.toString();
  useEffect(() => {
    setLoading(true);
    const q = new URLSearchParams(query); q.set('limit', '24');
    api(`/products?${q}`).then(setRes).catch(() => setRes({ data: [], total: 0, pages: 1 })).finally(() => setLoading(false));
  }, [query]);

  // debounce search box into the URL
  useEffect(() => {
    const t = setTimeout(() => {
      const p = new URLSearchParams(params);
      if (search) p.set('search', search); else p.delete('search');
      p.delete('page');
      if (p.toString() !== params.toString()) setParams(p, { replace: true });
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const selected = (k) => (params.get(k) || '').split(',').filter(Boolean);
  const toggle = (k, v) => {
    const cur = selected(k);
    const next = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v];
    const p = new URLSearchParams(params);
    if (next.length) p.set(k, next.join(',')); else p.delete(k);
    p.delete('page');
    setParams(p);
  };
  const clear = () => { setSearch(''); setParams({}); };
  const active = useMemo(() => GROUPS.flatMap(([k, , fmt]) => selected(k).map((v) => [k, v, fmt(v)])), [query]);
  const page = Number(params.get('page') || 1);
  const goPage = (n) => { const p = new URLSearchParams(params); p.set('page', n); setParams(p); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  return (
    <div className="page catalogue">
      <header className="page-hero small">
        <p className="eyebrow">Collection</p>
        <h1>Porcelain tiles</h1>
        <div className="searchbar">
          <svg viewBox="0 0 24 24" width="20" height="20"><path fill="none" stroke="currentColor" strokeWidth="2" d="m21 21-4.3-4.3M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z"/></svg>
          <input placeholder="Search by name, colour, size, effect or reference…" value={search} onChange={(e) => setSearch(e.target.value)} />
          {search && <button onClick={() => setSearch('')} aria-label="Clear">×</button>}
        </div>
      </header>

      <div className="catalogue-body">
        <aside className={`filters ${drawer ? 'open' : ''}`}>
          <div className="filters-head"><h3>Filters</h3>{(active.length > 0 || search) && <button className="link" onClick={clear}>Clear all</button>}
            <button className="close-drawer" onClick={() => setDrawer(false)}>×</button></div>
          {GROUPS.map(([k, title, fmt]) => (filters[k]?.length ? (
            <details key={k} open={k !== 'model'}>
              <summary>{title}</summary>
              <div className={`chips ${k === 'color' ? 'swatches' : ''}`}>
                {filters[k].map(({ value, count }) => (
                  <button key={value} className={`chip ${selected(k).includes(value) ? 'on' : ''}`} onClick={() => toggle(k, value)}>
                    {k === 'color' && <i style={{ background: colorHex(value) }} />}{fmt(value)} <small>{count}</small>
                  </button>
                ))}
              </div>
            </details>
          ) : null))}
        </aside>

        <section className="results">
          <div className="results-bar">
            <button className="btn ghost filter-btn" onClick={() => setDrawer(true)}>Filters {active.length ? `(${active.length})` : ''}</button>
            <span className="muted">{loading ? 'Loading…' : `${res.total} tile${res.total === 1 ? '' : 's'}`}</span>
            <div className="active-chips">
              {active.map(([k, v, t]) => <button key={k + v} className="chip on" onClick={() => toggle(k, v)}>{t} ×</button>)}
            </div>
            <select value={params.get('sort') || ''} onChange={(e) => { const p = new URLSearchParams(params); e.target.value ? p.set('sort', e.target.value) : p.delete('sort'); setParams(p); }}>
              <option value="">Recommended</option><option value="newest">Newest</option><option value="model">Name A–Z</option>
            </select>
          </div>
          <div className={`grid ${loading ? 'dim' : ''}`}>
            {res.data.map((p) => <TileCard key={p.id} p={p} />)}
          </div>
          {!loading && !res.data.length && (
            <div className="empty"><h3>No tiles match your search</h3><button className="btn ghost" onClick={clear}>Clear filters</button></div>
          )}
          {res.pages > 1 && (
            <div className="pager">
              {Array.from({ length: res.pages }, (_, i) => i + 1).map((n) => (
                <button key={n} className={n === page ? 'on' : ''} onClick={() => goPage(n)}>{n}</button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
