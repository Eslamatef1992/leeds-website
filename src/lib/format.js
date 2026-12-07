import { valueLabel, finishText, cutText, sizeText } from './i18n';

export const finishLabel = finishText;
export const cutLabel = cutText;
export const label = valueLabel;
export const sizeLabel = sizeText;

export function parseSize(size) {
  const m = String(size || '').match(/(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)/i);
  return m ? [Number(m[1]), Number(m[2])] : [60, 60];
}

export const productName = (p) => `${valueLabel(p.model)} ${valueLabel(p.color)}`;
