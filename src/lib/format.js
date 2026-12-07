const FINISH = { MT: 'Matt', PL: 'Polished', LP: 'Lappato', SG: 'Semi-gloss', GL: 'Gloss' };
const CUT = { RECT: 'Rectified' };

const title = (s) => String(s || '').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

export const finishLabel = (f) => FINISH[f] || title(f);
export const cutLabel = (c) => CUT[c] || title(c) || 'Standard';
export const label = title;
export const sizeLabel = (s) => (s ? s.toLowerCase().replace('x', ' × ') + ' cm' : '');

export function parseSize(size) {
  const m = String(size || '').match(/(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)/i);
  return m ? [Number(m[1]), Number(m[2])] : [60, 60];
}

export const productName = (p) => `${title(p.model)} ${title(p.color)}`;
