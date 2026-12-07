import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import TileCard from '../components/TileCard';
import FilterBar, { GROUPS } from '../components/FilterBar';
import { useLang } from '../lib/i18n';
import { label } from '../lib/format';

export default function Products() {
  const { t } = useLang();
  const [params, setParams] = useSearchParams();
  const [filters, setFilters] = useState({});
  const [res, setRes] = useState({ data: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(params.get('search') || '');

  useEffect(() => { api('/products/filters').then(setFilters).catch(() => {}); }, []);

  const query = params.toString();
  useEffect(() => {
    setLoading(true);
    const q = new URLSearchParams(query); q.set('limit', '24');
    api(`/products?${q}`).then(setRes).catch(() => setRes({ data: [], total: 0, pages: 1 })).finally(() => setLoading(false));
  }, [query]);

  useEffect(() => {
    const tm = setTimeout(() => {
      const p = new URLSearchParams(params);
      if (search) p.set('search', search); else p.delete('search');
      p.delete('page');
      if (p.toString() !== params.toString()) setParams(p, { replace: true });
    }, 300);
    return () => clearTimeout(tm);
  }, [search]);

  const selected = (k) => (params.get(k) || '').split(',').filter(Boolean);
  const update = (fn) => { const p = new URLSearchParams(params); fn(p); p.delete('page'); setParams(p); };
  const toggle = (k, v) => update((p) => {
    const cur = selected(k);
    const next = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v];
    if (next.length) p.set(k, next.join(',')); else p.delete(k);
  });
  const clearGroup = (k) => update((p) => p.delete(k));
  const clear = () => { setSearch(''); setParams({}); };
  const active = useMemo(() => [...GROUPS, ['color_family', '', label]].flatMap(([k, , fmt]) => selected(k).map((v) => [k, v, fmt(v)])), [query, t]);
  const page = Number(params.get('page') || 1);
  const goPage = (n) => { const p = new URLSearchParams(params); p.set('page', n); setParams(p); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  return (
    <div className="page catalogue">
      <header className="page-hero small">
        <p className="eyebrow">{t('collection')}</p>
        <h1>{t('porcelain_tiles')}</h1>
      </header>

      <div className="filter-sticky">
        <div className="searchbar big">
            <svg viewBox="0 0 24 24" width="18" height="18"><path fill="none" stroke="currentColor" strokeWidth="2" d="m21 21-4.3-4.3M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z"/></svg>
            <input placeholder={t('search_ph')} value={search} onChange={(e) => setSearch(e.target.value)} />
            {search && <button onClick={() => setSearch('')} aria-label="Clear">×</button>}
        </div>
        <div className="filter-row">
          <FilterBar filters={filters} selected={selected} onToggle={toggle} onClearGroup={clearGroup} />
          <select className="sort" value={params.get('sort') || ''} aria-label={t('sort')} onChange={(e) => update((p) => (e.target.value ? p.set('sort', e.target.value) : p.delete('sort')))}>
            <option value="">{t('name_az')}</option><option value="model_desc">{t('name_za')}</option><option value="newest">{t('newest')}</option>
          </select>
        </div>
        <div className="results-bar">
          <span className="count">{loading ? t('loading') : `${res.total} ${res.total === 1 ? t('tile') : t('tiles')}`}</span>
          <div className="active-chips">
            {active.map(([k, v, txt]) => <button key={k + v} className="chip on" onClick={() => toggle(k, v)}>{txt} ×</button>)}
            {(active.length > 0 || search) && <button className="link" onClick={clear}>{t('clear_all')}</button>}
          </div>
        </div>
      </div>

      <section className="results">
        <div className={`grid ${loading ? 'dim' : ''}`}>
          {res.data.map((p) => <TileCard key={p.id} p={p} />)}
        </div>
        {!loading && !res.data.length && (
          <div className="empty"><h3>{t('no_match')}</h3><button className="btn ghost" onClick={clear}>{t('clear_filters')}</button></div>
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
  );
}
