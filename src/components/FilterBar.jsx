import { useEffect, useRef, useState } from 'react';
import { useLang } from '../lib/i18n';
import { cutLabel, finishLabel, label, parseSize, sizeLabel } from '../lib/format';
import { colorHex } from '../lib/textures';

export const GROUPS = [
  ['size', 'f_size', sizeLabel],
  ['model', 'f_model', label],
  ['body_type', 'f_body', label],
  ['effect', 'f_effect', label],
  ['color', 'f_color', label],
  ['finish', 'f_finish', finishLabel],
  ['cut', 'f_cut', cutLabel],
  ['roughness', 'f_roughness', (v) => v],
];

function SizeIcon({ value }) {
  const [a, b] = parseSize(value);
  const k = 22 / Math.max(a, b);
  return <i className="size-ico" style={{ width: Math.max(4, a * k), height: Math.max(4, b * k) }} />;
}

/** Horizontal row of dropdown filters, in the style of the reference catalogue sites. */
export default function FilterBar({ filters, selected, onToggle, onClearGroup }) {
  const { t } = useLang();
  const [open, setOpen] = useState(null);
  const ref = useRef();
  useEffect(() => {
    const close = (e) => { if (!ref.current?.contains(e.target)) setOpen(null); };
    const esc = (e) => e.key === 'Escape' && setOpen(null);
    document.addEventListener('pointerdown', close); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', esc); };
  }, []);

  return (
    <div className="filterbar" ref={ref}>
      {GROUPS.map(([k, titleKey, fmt]) => {
        const opts = filters[k] || [];
        if (!opts.length) return null;
        const sel = selected(k);
        return (
          <div key={k} className={`fb-item ${open === k ? 'open' : ''}`}>
            <button className={`fb-btn ${sel.length ? 'has' : ''}`} onClick={() => setOpen(open === k ? null : k)} aria-expanded={open === k}>
              {t(titleKey)}{sel.length > 0 && <b>{sel.length}</b>}<span className="caret" />
            </button>
            {open === k && (
              <div className={`fb-panel ${k === 'color' ? 'swatch-panel' : ''} ${k === 'size' ? 'size-panel' : ''}`}>
                <div className="fb-options">
                  {opts.map(({ value, count }) => (
                    <label key={value} className={`fb-opt ${sel.includes(value) ? 'on' : ''}`}>
                      <input type="checkbox" checked={sel.includes(value)} onChange={() => onToggle(k, value)} />
                      {k === 'color' && <i className="sw" style={{ background: colorHex(value) }} />}
                      {k === 'size' && <SizeIcon value={value} />}
                      <span>{fmt(value)}</span><small>{count}</small>
                    </label>
                  ))}
                </div>
                <div className="fb-foot">
                  <button className="link" onClick={() => onClearGroup(k)} disabled={!sel.length}>{t('clear_all')}</button>
                  <button className="btn small" onClick={() => setOpen(null)}>{t('apply')}</button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
