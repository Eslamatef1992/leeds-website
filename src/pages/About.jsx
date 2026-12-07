import { Link } from 'react-router-dom';
import { useSettings } from '../lib/settings';
import Reveal from '../components/Reveal';

const VALUES = [
  ['Curated selection', 'Every collection is chosen in person from leading European and regional factories.'],
  ['Large formats', 'From 15×90 planks to 120×280 slabs for seamless floors, walls and facades.'],
  ['Technical quality', 'Full-body porcelain with rated slip resistance, made for Kuwait’s climate.'],
  ['Project support', 'Samples, quantities and technical advice for homes, architects and contractors.'],
];

export default function About() {
  const s = useSettings();
  return (
    <div className="page">
      <header className="page-hero">
        <p className="eyebrow">About us</p>
        <h1>{s.about_title || 'About Leeds Ceramic'}</h1>
        <p className="lead">{s.about_text}</p>
      </header>
      <section className="section values">
        {VALUES.map(([t, d], i) => (
          <Reveal key={t} className="value" delay={i * 80}><span>0{i + 1}</span><h3>{t}</h3><p>{d}</p></Reveal>
        ))}
      </section>
      <section className="cta-band">
        <h2>Visit our showroom</h2>
        <p>See and touch every surface before you choose.</p>
        <Link to="/contact" className="btn">Get in touch</Link>
      </section>
    </div>
  );
}
