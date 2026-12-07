import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, fileUrl } from '../api';
import { useLang } from '../lib/i18n';

const CATS = ['catalogue', 'technical', 'certificate', 'installation', 'other'];

export default function Downloads() {
  const { t, pick } = useLang();
  const [rows, setRows] = useState(null);
  const [tab, setTab] = useState('');
  useEffect(() => { api('/downloads').then(setRows).catch(() => setRows([])); }, []);
  const list = (rows || []).filter((r) => !tab || r.category === tab);
  const present = new Set((rows || []).map((r) => r.category));
  return (
    <div className="page">
      <header className="page-hero small">
        <p className="eyebrow">{t('resources')}</p>
        <h1>{t('downloads')}</h1>
        <p className="lead">{t('downloads_lead')}</p>
      </header>
      {rows?.length > 0 && (
        <div className="tabs">
          <button className={!tab ? 'on' : ''} onClick={() => setTab('')}>{t('all')}</button>
          {CATS.filter((k) => present.has(k)).map((k) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{t(`cat_${k}`)}</button>)}
        </div>
      )}
      {rows && !rows.length && (
        <div className="empty"><h3>{t('coming_soon')}</h3><p className="muted">{t('coming_soon_text')}</p><Link to="/contact" className="btn">{t('request_catalogue')}</Link></div>
      )}
      <div className="dl-grid">
        {list.map((d) => (
          <a key={d.id} href={fileUrl(d.file_url)} target="_blank" rel="noreferrer" className="dl-card">
            <div className="dl-cover" style={d.cover_image ? { backgroundImage: `url(${fileUrl(d.cover_image)})` } : undefined}>
              {!d.cover_image && <span>{pick(d, 'title').slice(0, 1)}</span>}
            </div>
            <div className="dl-info"><small>{t(`cat_${d.category}`)}</small><h3>{pick(d, 'title')}</h3>
              {d.product_model && <p className="muted">{d.product_model}</p>}
              <span className="dl-btn">{t('download')} ↓</span></div>
          </a>
        ))}
      </div>
    </div>
  );
}
