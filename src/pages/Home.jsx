import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, fileUrl } from '../api';
import { useSettings } from '../lib/settings';
import { useLang } from '../lib/i18n';
import { label } from '../lib/format';
import { tileDataUrl } from '../lib/textures';
import TileCard from '../components/TileCard';
import Reveal from '../components/Reveal';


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
  // Every home text can be overridden by the super admin (settings home_<key> / home_<key>_ar)
  const tx = (k) => pick(s, `home_${k}`) || t(k);
  // Home images set by the super admin; generated surfaces until then
  const img = (k, fallback) => (s[k] ? fileUrl(s[k]) : fallback);
  const [featured, setFeatured] = useState([]);
  const [total, setTotal] = useState(null);
  const [counts, setCounts] = useState({});
  useEffect(() => {
    api('/products?featured=1&limit=8').then((r) => setFeatured(r.data)).catch(() => {});
    api('/products?limit=1').then((r) => setTotal(r.total)).catch(() => {});
    api('/products/filters').then((f) => setCounts(Object.fromEntries((f.effect || []).map((e) => [e.value, e.count])))).catch(() => {});
  }, []);

  // Banner chosen by the super admin: default black 3D, an image or a video
  const heroMode = s.hero_mode === 'image' && s.hero_image ? 'image' : s.hero_mode === 'video' && s.hero_video ? 'video' : 'default';
  return (
    <>
      <section className={`hero hero-${heroMode}`}>
        {heroMode === 'default' ? (
          <div className="hero-flat" aria-hidden="true">
            {heroTiles(featured).map((p, i) => (
              <span key={p.code + i} className="hero-flat-tile" style={{ backgroundImage: `url(${img(`home_hero_img_${i + 1}`, p.cover_image ? fileUrl(p.cover_image) : tileDataUrl(p, 500))})` }} />
            ))}
          </div>
        ) : <HeroMedia s={s} mode={heroMode} />}
        <div className="hero-copy">
          <h1>{pick(s, 'hero_title') || t('hero_title')}</h1>
          <p className="lead">{pick(s, 'hero_subtitle') || t('hero_sub')}</p>
          <div className="hero-actions">
            <Link to="/products" className="btn">{tx('explore')}</Link>
            <Link to="/contact" className="btn ghost">{tx('visit_showroom')}</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <Reveal className="section-head">
          <p className="eyebrow">{tx('by_effect')}</p>
          <h2>{tx('find_surface')}</h2>
        </Reveal>
        <div className="effects">
          {EFFECTS.map((e, i) => (
            <Reveal key={e.effect} delay={i * 80}>
              <Link to={`/products?effect=${encodeURIComponent(e.effect)}`} className="effect-card">
                <div className="effect-img" style={{ backgroundImage: `url(${img(`home_fx_img_${i + 1}`, tileDataUrl({ code: `fx-${e.effect}`, ...e, size: '60X120' }, 520))})` }} />
                {counts[e.effect] != null && <span className="effect-count">{counts[e.effect]}</span>}
                <div className="effect-copy"><h3>{label(e.effect)}</h3><p>{tx(e.text)}</p><span>{tx('view')} {t('arr')}</span></div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section featured">
        <Reveal className="section-head row">
          <div><p className="eyebrow">{tx('selected')}</p><h2>{tx('featured')}</h2></div>
          <Link to="/products" className="link-arrow">{tx('view_all')} {total ? `${total} ${tx('tiles')}` : ''} {t('arr')}</Link>
        </Reveal>
        <div className="grid">
          {featured.map((p, i) => <Reveal key={p.id} delay={(i % 3) * 70}><TileCard p={p} /></Reveal>)}
        </div>
      </section>

      <section className="formats">
        <Reveal className="formats-inner">
          <p className="eyebrow">{tx('formats_eyebrow')}</p>
          <h2>{tx('formats_title')}</h2>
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
          <h2>{tx('about_headline')}</h2>
          <p>{pick(s, 'about_text')}</p>
          <Link to="/about" className="link-arrow">{tx('our_story')} {t('arr')}</Link>
        </Reveal>
        <Reveal className="split-media" delay={120}>
          <div className="stack3d" dir="ltr">
            {['TRAVERTINE|MIEL', 'STONE|WHITE', 'WOOD|NOGAL'].map((k, i) => {
              const [effect, color] = k.split('|');
              return <div key={k} className={`slab s${i}`} style={{ backgroundImage: `url(${img(`home_about_img_${i + 1}`, tileDataUrl({ code: `ab${i}`, effect, color, size: '60X120' }, 420))})` }} />;
            })}
          </div>
        </Reveal>
      </section>

      <section className="cta-band">
        <Reveal>
          <h2>{tx('cta_title')}</h2>
          <p>{tx('cta_text')}</p>
          <div className="hero-actions center">
            <Link to="/downloads" className="btn">{tx('go_downloads')}</Link>
            <Link to="/contact" className="btn ghost light">{tx('ask_quote')}</Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}

/** Image or video banner background with a dark overlay so the text stays readable. */
function HeroMedia({ s, mode }) {
  const overlay = Math.min(80, Math.max(0, Number(s.hero_overlay ?? 40))) / 100;
  const poster = s.hero_poster ? fileUrl(s.hero_poster) : '';
  // Phones in data-saver mode and visitors who prefer reduced motion get the still cover instead of the video
  const still = typeof window !== 'undefined' && (navigator.connection?.saveData || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  return (
    <div className="hero-media" aria-hidden="true">
      {mode === 'image' && (
        <picture>
          {s.hero_image_mobile && <source media="(max-width: 700px)" srcSet={fileUrl(s.hero_image_mobile)} />}
          <img src={fileUrl(s.hero_image)} alt="" fetchpriority="high" />
        </picture>
      )}
      {mode === 'video' && (still && poster
        ? <img src={poster} alt="" />
        : <video src={fileUrl(s.hero_video)} poster={poster || undefined} autoPlay muted loop playsInline preload="auto" />)}
      <div className="hero-shade" style={{ '--o1': (overlay + 0.15).toFixed(2), '--o2': (overlay * 0.5).toFixed(2) }} />
    </div>
  );
}

/* Flat, still tiles for the default black banner (no 3D, no motion). */
const HERO_SAMPLE = [
  { code: 'h1', effect: 'TRAVERTINE', color: 'BEIGE', size: '60X120' },
  { code: 'h2', effect: 'STONE', color: 'WHITE', size: '60X120' },
  { code: 'h3', effect: 'WOOD', color: 'OAK', size: '20X120' },
  { code: 'h4', effect: 'CONCRETE', color: 'SAND', size: '60X120' },
];
const heroTiles = (featured) => HERO_SAMPLE.map((s, i) => featured[i] || s);
