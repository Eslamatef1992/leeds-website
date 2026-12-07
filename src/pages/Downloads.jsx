import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, fileUrl } from '../api';

const TABS = [['', 'All'], ['catalogue', 'Catalogues'], ['technical', 'Technical sheets'], ['certificate', 'Certificates'], ['installation', 'Installation'], ['other', 'Other']];

export default function Downloads() {
  const [rows, setRows] = useState(null);
  const [tab, setTab] = useState('');
  useEffect(() => { api('/downloads').then(setRows).catch(() => setRows([])); }, []);
  const list = (rows || []).filter((r) => !tab || r.category === tab);
  const present = new Set((rows || []).map((r) => r.category));
  return (
    <div className="page">
      <header className="page-hero small">
        <p className="eyebrow">Resources</p>
        <h1>Downloads</h1>
        <p className="lead">Catalogues, technical data sheets and certificates for every Leeds Ceramic collection.</p>
      </header>
      <div className="tabs">
        {TABS.filter(([k]) => !k || present.has(k)).map(([k, t]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{t}</button>)}
      </div>
      {rows && !rows.length && (
        <div className="empty"><h3>Catalogues are coming soon</h3><p className="muted">Contact us and we'll send you the latest catalogue directly.</p><Link to="/contact" className="btn">Request a catalogue</Link></div>
      )}
      <div className="dl-grid">
        {list.map((d) => (
          <a key={d.id} href={fileUrl(d.file_url)} target="_blank" rel="noreferrer" className="dl-card">
            <div className="dl-cover" style={d.cover_image ? { backgroundImage: `url(${fileUrl(d.cover_image)})` } : undefined}>
              {!d.cover_image && <span>{d.title.slice(0, 1)}</span>}
            </div>
            <div className="dl-info"><small>{d.category}</small><h3>{d.title}</h3>
              {d.product_model && <p className="muted">{d.product_model}</p>}
              <span className="dl-btn">Download ↓</span></div>
          </a>
        ))}
      </div>
    </div>
  );
}
