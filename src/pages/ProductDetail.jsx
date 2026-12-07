import { Suspense, lazy, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, fileUrl } from '../api';
import { cutLabel, finishLabel, label, productName, sizeLabel } from '../lib/format';
import { tileDataUrl, colorHex } from '../lib/textures';
import { useLang } from '../lib/i18n';
import TileCard from '../components/TileCard';
import EnquiryForm from '../components/EnquiryForm';

const TileViewer3D = lazy(() => import('../components/TileViewer3D'));

export default function ProductDetail() {
  const { slug } = useParams();
  const { t, pick, lang } = useLang();
  const [p, setP] = useState(null);
  const [err, setErr] = useState('');
  const [view, setView] = useState('image'); // image (default) | slab | floor
  const [photo, setPhoto] = useState(null);

  useEffect(() => {
    setP(null); setErr(''); setPhoto(null); setView('image');
    window.scrollTo(0, 0);
    api(`/products/${slug}`).then(setP).catch((e) => setErr(e.message));
  }, [slug]);
  useEffect(() => { if (p) document.title = `${productName(p)} ${p.size} | Leeds Ceramic`; }, [p, lang]);

  if (err) return <div className="page center-msg"><h1>{t('not_found_tile')}</h1><Link to="/products" className="btn">{t('back_collection')}</Link></div>;
  if (!p) return <div className="page center-msg"><div className="loader" /></div>;

  const specs = [
    [t('reference'), p.code], [t('series'), label(p.model)], [t('size'), sizeLabel(p.size)], [t('colour'), label(p.color)],
    [t('finish'), finishLabel(p.finish)], [t('effect'), label(p.effect)], [t('body'), label(p.body_type)], [t('edge'), cutLabel(p.cut)],
    [t('thickness'), p.thickness && `${p.thickness} ${t('mm')}`], [t('slip'), p.roughness], [t('faces'), p.faces],
  ].filter(([, v]) => v);
  const gallery = p.images.filter((i) => i.kind !== 'ambience');
  // Photos uploaded for the 3D Tile / On the Floor buttons replace the interactive 3D views
  const viewPhoto = view === 'slab' ? p.image_3d : view === 'floor' ? p.image_floor : null;
  const ambience = p.images.filter((i) => i.kind === 'ambience');
  const sizes = [...new Map([p, ...p.variants].map((v) => [v.size, v])).values()];
  const colours = [p, ...p.variants].filter((v) => v.size === p.size);
  const desc = pick(p, 'description');

  return (
    <div className="page product">
      <nav className="crumbs"><Link to="/">{t('home')}</Link> / <Link to="/products">{t('collection')}</Link> / <Link to={`/products?effect=${encodeURIComponent(p.effect)}`}>{label(p.effect)}</Link> / <span>{label(p.model)}</span></nav>

      <div className="product-top">
        <div className="viewer-wrap">
          <div className={`viewer view-${view}`}>
            {view === 'image' ? (
              (photo || p.cover_image)
                ? <img className="viewer-photo" src={fileUrl(photo || p.cover_image)} alt={productName(p)} />
                : <div className="viewer-static"><img src={tileDataUrl(p, 900)} alt={productName(p)} /></div>
            ) : viewPhoto ? (
              <img className="viewer-photo" src={fileUrl(viewPhoto)} alt={productName(p)} />
            ) : (
              <Suspense fallback={<div className="viewer-fallback" style={{ backgroundImage: `url(${tileDataUrl(p, 600)})` }} />}>
                <TileViewer3D product={p} mode={view} key={view} />
              </Suspense>
            )}
            {view !== 'image' && !viewPhoto && <p className="viewer-hint">{t('drag_hint')}</p>}
          </div>
          <div className="viewer-tools">
            <button className={view === 'image' ? 'on' : ''} onClick={() => { setPhoto(null); setView('image'); }}>{t('v_image')}</button>
            <button className={view === 'slab' ? 'on' : ''} onClick={() => setView('slab')}>{t('tile_3d')}</button>
            <button className={view === 'floor' ? 'on' : ''} onClick={() => setView('floor')}>{t('on_floor')}</button>
            {gallery.filter((g) => g.url !== p.cover_image).length > 0 && <span className="tools-sep" />}
            {gallery.filter((g) => g.url !== p.cover_image).map((g) => (
              <button key={g.id} className={`thumb ${view === 'image' && photo === g.url ? 'on' : ''}`} onClick={() => { setPhoto(g.url); setView('image'); }} style={{ backgroundImage: `url(${fileUrl(g.url)})` }} aria-label="Photo" />
            ))}
          </div>
        </div>

        <div className="product-info">
          <p className="eyebrow">{t('effect_suffix') === 'effect' ? `${label(p.effect)} effect` : `${t('effect_suffix')} ${label(p.effect)}`} · {t('ref')} {p.code}</p>
          <h1><span dir="ltr">{label(p.model)}</span> <em>{label(p.color)}</em></h1>
          <p className="product-size">{sizeLabel(p.size)} · {finishLabel(p.finish)} · {label(p.body_type)}</p>
          {desc && <p className="product-desc">{desc}</p>}

          {sizes.length > 1 && (
            <div className="variant-block"><h4>{t('available_sizes')}</h4>
              <div className="chips">{sizes.map((v) => (
                <Link key={v.size} to={`/products/${v.slug}`} className={`chip ${v.size === p.size ? 'on' : ''}`}>{sizeLabel(v.size)}</Link>
              ))}</div>
            </div>
          )}
          {colours.length > 1 && (
            <div className="variant-block"><h4>{t('colours_in_size')}</h4>
              <div className="chips swatches">{colours.map((v) => (
                <Link key={v.id} to={`/products/${v.slug}`} className={`chip ${v.id === p.id ? 'on' : ''}`}><i style={{ background: colorHex(v.color) }} />{label(v.color)}</Link>
              ))}</div>
            </div>
          )}

          <table className="specs"><tbody>{specs.map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}</tbody></table>

          <Packaging p={p} />

          {p.downloads.length > 0 && (
            <div className="variant-block"><h4>{t('downloads')}</h4>
              <ul className="dl-list">{p.downloads.map((d) => (
                <li key={d.id}><a href={fileUrl(d.file_url)} target="_blank" rel="noreferrer" download><span>{pick(d, 'title')}</span><small>{t(`cat_${d.category}`)}</small><b>↓</b></a></li>
              ))}</ul>
            </div>
          )}

          <details className="enquire" open>
            <summary>{t('ask_tile')}</summary>
            <EnquiryForm product={p} compact />
          </details>
        </div>
      </div>

      {ambience.length > 0 && (
        <section className="section"><h2>{t('in_situ')}</h2>
          <div className="ambience">{ambience.map((a) => <img key={a.id} src={fileUrl(a.url)} alt={productName(p)} loading="lazy" />)}</div>
        </section>
      )}
      {p.variants.length > 0 && (
        <section className="section"><h2>{t('more_series', { s: label(p.model) })}</h2>
          <div className="grid">{p.variants.map((v) => <TileCard key={v.id} p={v} />)}</div>
        </section>
      )}
      {p.related.length > 0 && (
        <section className="section"><h2>{t('may_like')}</h2>
          <div className="grid">{p.related.map((v) => <TileCard key={v.id} p={v} />)}</div>
        </section>
      )}
    </div>
  );
}

const num = (v) => (v == null || v === '' ? '' : String(Number(v)));

/** Collapsible packaging table (shown only when the product has packaging details). */
function Packaging({ p }) {
  const { t } = useLang();
  const [open, setOpen] = useState(true);
  const unit = p.pack_unit && (t(`unit_${p.pack_unit}`) !== `unit_${p.pack_unit}` ? t(`unit_${p.pack_unit}`) : p.pack_unit);
  const rows = [
    [t('pk_unit'), unit],
    [t('pk_pieces'), num(p.box_pieces)],
    [t('pk_m2'), num(p.box_m2) && `${num(p.box_m2)} ${t('m2')}`],
    [t('pk_box_kg'), num(p.box_weight) && `${num(p.box_weight)} ${t('kg')}`],
    [t('pk_pallet_boxes'), num(p.pallet_boxes)],
    [t('pk_pallet_kg'), num(p.pallet_weight) && `${num(p.pallet_weight)} ${t('kg')}`],
  ].filter(([, v]) => v);
  if (!rows.length) return null;
  return (
    <section className={`pack-card ${open ? 'open' : ''}`}>
      <button className="pack-head" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span>{t('packaging')}</span><i className="pack-toggle" aria-hidden="true" />
      </button>
      {open && <table className="specs pack-table"><tbody>{rows.map(([k, v]) => <tr key={k}><th>{k}</th><td dir="ltr">{v}</td></tr>)}</tbody></table>}
    </section>
  );
}
