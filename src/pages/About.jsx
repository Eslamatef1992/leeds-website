import { Link } from 'react-router-dom';
import { useSettings } from '../lib/settings';
import { useLang } from '../lib/i18n';
import Reveal from '../components/Reveal';

export default function About() {
  const s = useSettings();
  const { t, pick } = useLang();
  // Cards edited by the super admin; built-in ones until then
  let cards = [];
  try { cards = JSON.parse(s.about_values || 'null') || []; } catch { cards = []; }
  if (!s.about_values) cards = [1, 2, 3, 4].map((n) => ({ title: t(`v${n}`), text: t(`v${n}d`) }));
  return (
    <div className="page">
      <header className="page-hero">
        <p className="eyebrow">{pick(s, 'about_eyebrow') || t('about_us')}</p>
        <h1>{pick(s, 'about_title') || t('about_title_default')}</h1>
        <p className="lead">{pick(s, 'about_text')}</p>
      </header>
      <section className="section values">
        {cards.map((c, i) => (
          <Reveal key={i} className="value" delay={i * 80}><span>{String(i + 1).padStart(2, '0')}</span><h3>{pick(c, 'title')}</h3><p>{pick(c, 'text')}</p></Reveal>
        ))}
      </section>
      <section className="cta-band">
        <h2>{t('visit_title')}</h2>
        <p>{t('visit_text')}</p>
        <Link to="/contact" className="btn">{t('get_in_touch')}</Link>
      </section>
    </div>
  );
}
