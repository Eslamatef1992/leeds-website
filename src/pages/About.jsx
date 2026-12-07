import { Link } from 'react-router-dom';
import { useSettings } from '../lib/settings';
import { useLang } from '../lib/i18n';
import Reveal from '../components/Reveal';

export default function About() {
  const s = useSettings();
  const { t, pick } = useLang();
  return (
    <div className="page">
      <header className="page-hero">
        <p className="eyebrow">{t('about_us')}</p>
        <h1>{pick(s, 'about_title') || t('about_title_default')}</h1>
        <p className="lead">{pick(s, 'about_text')}</p>
      </header>
      <section className="section values">
        {[1, 2, 3, 4].map((n, i) => (
          <Reveal key={n} className="value" delay={i * 80}><span>0{n}</span><h3>{t(`v${n}`)}</h3><p>{t(`v${n}d`)}</p></Reveal>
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
