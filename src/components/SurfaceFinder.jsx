import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useLang } from '../lib/i18n';
import { GROUPS } from './FilterBar';

const KEYS = ['effect', 'size', 'color', 'finish'];

/** Quick filter panel on the home page: pick effect, format, colour and finish, see the live count, jump to results. */
export default function SurfaceFinder() {
  const { t } = useLang();
  const nav = useNavigate();
  const [filters, setFilters] = useState({});
  const [sel, setSel] = useState({});
  const [count, setCount] = useState(null);
  useEffect(() => { api('/products/filters').then(setFilters).catch(() => {}); }, []);
  const qs = new URLSearchParams(Object.entries(sel).filter(([, v]) => v)).toString();
  useEffect(() => { api(`/products?limit=1&${qs}`).then((r) => setCount(r.total)).catch(() => {}); }, [qs]);

  return (
    <form className="finder" onSubmit={(e) => { e.preventDefault(); nav(`/products${qs ? `?${qs}` : ''}`); }}>
      {GROUPS.filter(([k]) => KEYS.includes(k)).map(([k, titleKey, fmt]) => (
        <label key={k} className="finder-field">
          <span>{t(titleKey)}</span>
          <select value={sel[k] || ''} onChange={(e) => setSel({ ...sel, [k]: e.target.value })}>
            <option value="">{t('finder_any')}</option>
            {(filters[k] || []).map(({ value, count: c }) => <option key={value} value={value}>{fmt(value)} ({c})</option>)}
          </select>
        </label>
      ))}
      <button className="btn">{t('show_tiles')}{count != null && <b className="count-badge">{count}</b>}</button>
    </form>
  );
}
