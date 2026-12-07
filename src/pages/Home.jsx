import { Suspense, lazy, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useSettings } from '../lib/settings';
import { useLang } from '../lib/i18n';
import { label } from '../lib/format';
import { tileDataUrl } from '../lib/textures';
import TileCard from '../components/TileCard';
import Reveal from '../components/Reveal';
import SurfaceFinder from '../components/SurfaceFinder';

const Hero3D = lazy(() => import('../components/Hero3D'));

const EFFECTS = [
  { effect: 'TRAVERTINE', color: 'BEIGE', text: 'fx_travertine' },
  { effect: 'STONE', color: 'GREIGE', text: 'fx_stone' },
  { effect: 'CROSS CUT', color: 'BONE', text: 'fx_crosscut' },
  { effect: 'CONCRETE', color: 'SAND', text: 'fx_concrete' },
  { effect: 'WOOD', color: 'OAK', text: 'fx_wood' },
];

export default function Home() {
  const s = useSettings();
  const { t, pick, isAr } = useLang();
  const [featured, setFeatured] = useState([]);
  const [total, setTotal] = useState(null);
  const [counts, setCounts] = useState({});
  useEffect(() => {
    api('/products?featured=1&limit=8').then((r) => setFeatured(r.data)).catch(() => {});
    api('/products?limit=1').then((r) => setTotal(r.total)).catch(() => {});
    api('/products/filters').then((f) => setCounts(Object.fromEntries((f.effect || []).map((e) => [e.value, e.count])))).catch(() => {});
  }, []);

  return (
    <>
      <section className="hero">
        <div className="hero-canvas">
          <Suspense fallback={null}><Hero3D products={featured.slice(0, 5)} rtl={isAr} /></Suspense>
        </div>
        <div className="hero-copy">
          <p className="eyebrow">{t('hero_eyebrow')}</p>
          <h1>{pick(s, 'hero_title') || t('hero_title')}</h1>
          <p className="lead">{pick(s, 'hero_subtitle') || t('hero_sub')}</p>
          <div className="hero-actions">
            <Link to="/products" className="btn">{t('explore')}</Link>
            <Link to="/contact" className="btn ghost">{t('visit_showroom')}</Link>
          </div>
        </div>
        <div className="scroll-hint"><span /></div>
      </section>

      <section className="section">
        <Reveal className="section-head">
          <p className="eyebrow">{t('by_effect')}</p>
          <h2>{t('find_surface')}</h2>
        </Reveal>
        <Reveal><SurfaceFinder /></Reveal>
        <div className="effects">
          {EFFECTS.map((e, i) => (
            <Reveal key={e.effect} delay={i * 80}>
              <Link to={`/products?effect=${encodeURIComponent(e.effect)}`} className="effect-card">
                <div className="effect-img" style={{ backgroundImage: `url(${tileDataUrl({ code: `fx-${e.effect}`, ...e, size: '60X120' }, 520)})` }} />
                {counts[e.effect] != null && <span className="effect-count">{counts[e.effect]}</span>}
                <div className="effect-copy"><h3>{label(e.effect)}</h3><p>{t(e.text)}</p><span>{t('view')} {t('arr')}</span></div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section featured">
        <Reveal className="section-head row">
          <div><p className="eyebrow">{t('selected')}</p><h2>{t('featured')}</h2></div>
          <Link to="/products" className="link-arrow">{t('view_all')} {total ? `${total} ${t('tiles')}` : ''} {t('arr')}</Link>
        </Reveal>
        <div className="grid">
          {featured.map((p, i) => <Reveal key={p.id} delay={(i % 3) * 70}><TileCard p={p} /></Reveal>)}
        </div>
      </section>

      <section className="formats">
        <Reveal className="formats-inner">
          <p className="eyebrow">{t('formats_eyebrow')}</p>
          <h2>{t('formats_title')}</h2>
          <div className="format-row" dir="ltr">
            {[['15×90', 15, 90], ['20×120', 20, 120], ['60×60', 60, 60], ['60×120', 60, 120], ['120×120', 120, 120], ['120×280', 120, 280]].map(([txt, w, h]) => (
              <Link key={txt} to={`/products?size=${txt.replace('×', 'X')}`} className="format">
                <i style={{ width: w * 0.55, height: h * 0.55 }} /><span>{txt}</span>
              </Link>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="section split">
        <Reveal className="split-copy">
          <p className="eyebrow">{pick(s, 'about_title') || t('about_title_default')}</p>
          <h2>{t('about_headline')}</h2>
          <p>{pick(s, 'about_text')}</p>
          <Link to="/about" className="link-arrow">{t('our_story')} {t('arr')}</Link>
        </Reveal>
        <Reveal className="split-media" delay={120}>
          <div className="stack3d" dir="ltr">
            {['TRAVERTINE|MIEL', 'STONE|WHITE', 'WOOD|NOGAL'].map((k, i) => {
              const [effect, color] = k.split('|');
              return <div key={k} className={`slab s${i}`} style={{ backgroundImage: `url(${tileDataUrl({ code: `ab${i}`, effect, color, size: '60X120' }, 420)})` }} />;
            })}
          </div>
        </Reveal>
      </section>

      <section className="cta-band">
        <Reveal>
          <h2>{t('cta_title')}</h2>
          <p>{t('cta_text')}</p>
          <div className="hero-actions center">
            <Link to="/downloads" className="btn">{t('go_downloads')}</Link>
            <Link to="/contact" className="btn ghost light">{t('ask_quote')}</Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
