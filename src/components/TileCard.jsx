import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { tileDataUrl } from '../lib/textures';
import { fileUrl } from '../api';
import { label, parseSize, sizeLabel } from '../lib/format';
import { useLang } from '../lib/i18n';

/** Product card with a CSS 3D tilt + light-glare that follows the pointer. */
export default function TileCard({ p }) {
  const { t } = useLang();
  const ref = useRef();
  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.setProperty('--rx', `${-y * 12}deg`);
    ref.current.style.setProperty('--ry', `${x * 14}deg`);
    ref.current.style.setProperty('--gx', `${(x + 0.5) * 100}%`);
    ref.current.style.setProperty('--gy', `${(y + 0.5) * 100}%`);
  };
  const leave = () => { ref.current.style.setProperty('--rx', '0deg'); ref.current.style.setProperty('--ry', '0deg'); };
  const img = p.cover_image ? fileUrl(p.cover_image) : tileDataUrl(p, 420);
  const [a, b] = parseSize(p.size);
  const r = Math.min(a, b) / Math.max(a, b);
  // A real photo fills the whole card; a generated surface is drawn as a tile with its true proportions
  const shape = p.cover_image ? { position: 'absolute', inset: 0 } : { aspectRatio: `${r}`, ...(r > 0.7 ? { width: '66%' } : { height: '80%' }) };
  return (
    <Link to={`/products/${p.slug}`} className="tile-card" ref={ref} onMouseMove={move} onMouseLeave={leave}>
      <div className="tile-stage">
        <div className={`tile-face ${p.cover_image ? 'photo' : ''}`} style={{ backgroundImage: `url(${img})`, ...shape }}><span className="glare" /></div>
      </div>
      <div className="tile-info">
        <h3><span dir="ltr">{label(p.model)}</span> <em>{label(p.color)}</em></h3>
        <p>{sizeLabel(p.size)} · {t('ref')} {p.code}</p>
      </div>
    </Link>
  );
}
