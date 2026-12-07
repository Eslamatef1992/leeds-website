import { Suspense, lazy, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, fileUrl } from '../api';
import { cutLabel, finishLabel, label, productName, sizeLabel } from '../lib/format';
import { tileDataUrl, colorHex } from '../lib/textures';
import TileCard from '../components/TileCard';
import EnquiryForm from '../components/EnquiryForm';

const TileViewer3D = lazy(() => import('../components/TileViewer3D'));

export default function ProductDetail() {
  const { slug } = useParams();
  const [p, setP] = useState(null);
  const [err, setErr] = useState('');
  const [view, setView] = useState('slab');
  const [photo, setPhoto] = useState(null);

  useEffect(() => {
    setP(null); setErr(''); setPhoto(null); setView('slab');
    window.scrollTo(0, 0);
    api(`/products/${slug}`).then((d) => { setP(d); document.title = `${productName(d)} ${d.size} | Leeds Ceramic`; })
      .catch((e) => setErr(e.message));
  }, [slug]);

  if (err) return <div className="page center-msg"><h1>Tile not found</h1><Link to="/products" className="btn">Back to collection</Link></div>;
  if (!p) return <div className="page center-msg"><div className="loader" /></div>;

  const specs = [
    ['Reference', p.code], ['Series', label(p.model)], ['Size', sizeLabel(p.size)], ['Colour', label(p.color)],
    ['Finish', finishLabel(p.finish)], ['Effect', label(p.effect)], ['Body', label(p.body_type)], ['Edge', cutLabel(p.cut)],
    ['Thickness', p.thickness && `${p.thickness} mm`], ['Slip resistance', p.roughness], ['Faces', p.faces],
  ].filter(([, v]) => v);
  const gallery = p.images.filter((i) => i.kind !== 'ambience');
  const ambience = p.images.filter((i) => i.kind === 'ambience');
  const sizes = [...new Map([p, ...p.variants].map((v) => [v.size, v])).values()];
  const colours = [p, ...p.variants].filter((v) => v.size === p.size);

  return (
    <div className="page product">
      <nav className="crumbs"><Link to="/">Home</Link> / <Link to="/products">Collection</Link> / <Link to={`/products?effect=${encodeURIComponent(p.effect)}`}>{label(p.effect)}</Link> / <span>{label(p.model)}</span></nav>

      <div className="product-top">
        <div className="viewer">
          {photo ? <img className="viewer-photo" src={fileUrl(photo)} alt="" /> : (
            <Suspense fallback={<div className="viewer-fallback" style={{ backgroundImage: `url(${tileDataUrl(p, 600)})` }} />}>
              <TileViewer3D product={p} mode={view} key={view} />
            </Suspense>
          )}
          <div className="viewer-tools">
            <button className={!photo && view === 'slab' ? 'on' : ''} onClick={() => { setPhoto(null); setView('slab'); }}>3D tile</button>
            <button className={!photo && view === 'floor' ? 'on' : ''} onClick={() => { setPhoto(null); setView('floor'); }}>On the floor</button>
            {gallery.map((g) => (
              <button key={g.id} className={`thumb ${photo === g.url ? 'on' : ''}`} onClick={() => setPhoto(g.url)} style={{ backgroundImage: `url(${fileUrl(g.url)})` }} aria-label="Photo" />
            ))}
          </div>
          {!photo && <p className="viewer-hint">Drag to rotate · scroll to zoom</p>}
        </div>

        <div className="product-info">
          <p className="eyebrow">{label(p.effect)} effect · Ref {p.code}</p>
          <h1>{label(p.model)} <em>{label(p.color)}</em></h1>
          <p className="product-size">{sizeLabel(p.size)} · {finishLabel(p.finish)} · {label(p.body_type)}</p>
          {p.description && <p className="product-desc">{p.description}</p>}

          {sizes.length > 1 && (
            <div className="variant-block"><h4>Available sizes</h4>
              <div className="chips">{sizes.map((v) => (
                <Link key={v.size} to={`/products/${v.slug}`} className={`chip ${v.size === p.size ? 'on' : ''}`}>{sizeLabel(v.size)}</Link>
              ))}</div>
            </div>
          )}
          {colours.length > 1 && (
            <div className="variant-block"><h4>Colours in this size</h4>
              <div className="chips swatches">{colours.map((v) => (
                <Link key={v.id} to={`/products/${v.slug}`} className={`chip ${v.id === p.id ? 'on' : ''}`}><i style={{ background: colorHex(v.color) }} />{label(v.color)}</Link>
              ))}</div>
            </div>
          )}

          <table className="specs"><tbody>{specs.map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}</tbody></table>

          {p.downloads.length > 0 && (
            <div className="variant-block"><h4>Downloads</h4>
              <ul className="dl-list">{p.downloads.map((d) => (
                <li key={d.id}><a href={fileUrl(d.file_url)} target="_blank" rel="noreferrer" download><span>{d.title}</span><small>{d.category}</small><b>↓</b></a></li>
              ))}</ul>
            </div>
          )}

          <details className="enquire" open>
            <summary>Ask about this tile</summary>
            <EnquiryForm product={p} compact />
          </details>
        </div>
      </div>

      {ambience.length > 0 && (
        <section className="section"><h2>In situ</h2>
          <div className="ambience">{ambience.map((a) => <img key={a.id} src={fileUrl(a.url)} alt={productName(p)} loading="lazy" />)}</div>
        </section>
      )}

      {p.variants.length > 0 && (
        <section className="section"><h2>More from the {label(p.model)} series</h2>
          <div className="grid">{p.variants.map((v) => <TileCard key={v.id} p={v} />)}</div>
        </section>
      )}
      {p.related.length > 0 && (
        <section className="section"><h2>You may also like</h2>
          <div className="grid">{p.related.map((v) => <TileCard key={v.id} p={v} />)}</div>
        </section>
      )}
    </div>
  );
}
