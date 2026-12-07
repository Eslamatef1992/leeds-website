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

/** Colour families (Beige, White…) with their shades nested underneath. */
function ColorFamilies({ families, selected, onToggle }) {
  const famSel = selected('color_family');
  const shadeSel = selected('color');
  const [openFam, setOpenFam] = useState(() => new Set(families.filter((f) => f.shades.some((s) => shadeSel.includes(s.value))).map((f) => f.value)));
  const flip = (v) => { const n = new Set(openFam); n.has(v) ? n.delete(v) : n.add(v); setOpenFam(n); };
  return (
    <div className="fb-options families">
      {families.map((f) => {
        const famOn = famSel.includes(f.value);
        const single = f.shades.length === 1 && f.shades[0].value === f.value;
        return (
          <div key={f.value} className="family">
            <div className="family-row">
              <label className={`fb-opt ${famOn ? 'on' : ''}`}>
                <input type="checkbox" checked={famOn} onChange={() => onToggle('color_family', f.value)} />
                <i className="sw" style={{ background: colorHex(f.value === 'BROWN' ? 'OAK' : f.value === 'GREY' ? 'GREIGE' : f.value) }} />
                <span>{label(f.value)}</span><small>{f.count}</small>
              </label>
              {!single && <button type="button" className={`fam-caret ${openFam.has(f.value) ? 'open' : ''}`} onClick={() => flip(f.value)} aria-label="Shades"><span className="caret" /></button>}
            </div>
            {!single && openFam.has(f.value) && (
              <div className="shades">
                {f.shades.map((sh) => {
                  const on = famOn || shadeSel.includes(sh.value);
                  return (
                    <label key={sh.value} className={`fb-opt ${on ? 'on' : ''} ${famOn ? 'implied' : ''}`}>
                      <input type="checkbox" checked={on} disabled={famOn} onChange={() => onToggle('color', sh.value)} />
                      <i className="sw" style={{ background: colorHex(sh.value) }} />
                      <span>{label(sh.value)}</span><small>{sh.count}</small>
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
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
        const sel = k === 'color' ? [...selected('color'), ...selected('color_family')] : selected(k);
        return (
          <div key={k} className={`fb-item ${open === k ? 'open' : ''}`}>
            <button className={`fb-btn ${sel.length ? 'has' : ''}`} onClick={() => setOpen(open === k ? null : k)} aria-expanded={open === k}>
              {t(titleKey)}{sel.length > 0 && <b>{sel.length}</b>}<span className="caret" />
            </button>
            {open === k && (
              <div className={`fb-panel ${k === 'color' ? 'family-panel' : ''} ${k === 'size' ? 'size-panel' : ''}`}>
                {k === 'color' && filters.color_family?.length ? (
                  <ColorFamilies families={filters.color_family} selected={selected} onToggle={onToggle} />
                ) : (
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
                )}
                <div className="fb-foot">
                  <button className="link" onClick={() => { onClearGroup(k); if (k === 'color') onClearGroup('color_family'); }} disabled={!sel.length}>{t('clear_all')}</button>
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
