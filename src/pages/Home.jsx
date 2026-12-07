import { Suspense, lazy, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useSettings } from '../lib/settings';
import { tileDataUrl } from '../lib/textures';
import TileCard from '../components/TileCard';
import Reveal from '../components/Reveal';

const Hero3D = lazy(() => import('../components/Hero3D'));

const EFFECTS = [
  { effect: 'TRAVERTINE', color: 'BEIGE', title: 'Travertine', text: 'Vein-cut warmth of Roman stone' },
  { effect: 'STONE', color: 'GREIGE', title: 'Stone', text: 'Quiet, mineral, timeless' },
  { effect: 'CROSS CUT', color: 'BONE', title: 'Cross cut', text: 'Cloudy textures, open pores' },
  { effect: 'CONCRETE', color: 'SAND', title: 'Concrete', text: 'Soft urban minimalism' },
  { effect: 'WOOD', color: 'OAK', title: 'Wood', text: 'Natural planks, zero upkeep' },
];

export default function Home() {
  const s = useSettings();
  const [featured, setFeatured] = useState([]);
  const [total, setTotal] = useState(null);
  useEffect(() => {
    api('/products?featured=1&limit=8').then((r) => setFeatured(r.data)).catch(() => {});
    api('/products?limit=1').then((r) => setTotal(r.total)).catch(() => {});
  }, []);

  return (
    <>
      <section className="hero">
        <div className="hero-canvas">
          <Suspense fallback={null}><Hero3D products={featured.slice(0, 5)} /></Suspense>
        </div>
        <div className="hero-copy">
          <p className="eyebrow">Leeds Ceramic · Kuwait</p>
          <h1>{s.hero_title || 'Surfaces shaped by nature'}</h1>
          <p className="lead">{s.hero_subtitle || 'Large-format porcelain in stone, travertine, concrete and wood effects.'}</p>
          <div className="hero-actions">
            <Link to="/products" className="btn">Explore the collection</Link>
            <Link to="/contact" className="btn ghost">Visit our showroom</Link>
          </div>
        </div>
        <div className="scroll-hint"><span /></div>
      </section>

      <section className="section">
        <Reveal className="section-head">
          <p className="eyebrow">Explore by effect</p>
          <h2>Find your surface</h2>
        </Reveal>
        <div className="effects">
          {EFFECTS.map((e, i) => (
            <Reveal key={e.effect} delay={i * 80}>
              <Link to={`/products?effect=${encodeURIComponent(e.effect)}`} className="effect-card">
                <div className="effect-img" style={{ backgroundImage: `url(${tileDataUrl({ code: `fx-${e.effect}`, ...e, size: '60X120' }, 520)})` }} />
                <div className="effect-copy"><h3>{e.title}</h3><p>{e.text}</p><span>View →</span></div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section featured">
        <Reveal className="section-head row">
          <div><p className="eyebrow">Selected for you</p><h2>Featured tiles</h2></div>
          <Link to="/products" className="link-arrow">View all {total ? `${total} tiles` : ''} →</Link>
        </Reveal>
        <div className="grid">
          {featured.map((p, i) => <Reveal key={p.id} delay={(i % 4) * 70}><TileCard p={p} /></Reveal>)}
        </div>
      </section>

      <section className="formats">
        <Reveal className="formats-inner">
          <p className="eyebrow">Formats</p>
          <h2>From planks to monumental slabs</h2>
          <div className="format-row">
            {[['15×90', 15, 90], ['20×120', 20, 120], ['60×60', 60, 60], ['60×120', 60, 120], ['120×120', 120, 120], ['120×280', 120, 280]].map(([t, w, h]) => (
              <Link key={t} to={`/products?size=${t.replace('×', 'X')}`} className="format">
                <i style={{ width: w * 0.55, height: h * 0.55 }} /><span>{t}</span>
              </Link>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="section split">
        <Reveal className="split-copy">
          <p className="eyebrow">{s.about_title || 'About Leeds Ceramic'}</p>
          <h2>Curated porcelain for homes and projects across Kuwait</h2>
          <p>{s.about_text}</p>
          <Link to="/about" className="link-arrow">Our story →</Link>
        </Reveal>
        <Reveal className="split-media" delay={120}>
          <div className="stack3d">
            {['TRAVERTINE|MIEL', 'STONE|WHITE', 'WOOD|NOGAL'].map((k, i) => {
              const [effect, color] = k.split('|');
              return <div key={k} className={`slab s${i}`} style={{ backgroundImage: `url(${tileDataUrl({ code: `ab${i}`, effect, color, size: '60X120' }, 420)})` }} />;
            })}
          </div>
        </Reveal>
      </section>

      <section className="cta-band">
        <Reveal>
          <h2>Need catalogues or technical sheets?</h2>
          <p>Download our latest catalogues, data sheets and certificates.</p>
          <div className="hero-actions center">
            <Link to="/downloads" className="btn">Go to downloads</Link>
            <Link to="/contact" className="btn ghost light">Ask for a quotation</Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
