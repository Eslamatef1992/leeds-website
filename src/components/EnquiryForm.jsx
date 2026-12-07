import { useState } from 'react';
import { api } from '../api';
import { useLang } from '../lib/i18n';

export default function EnquiryForm({ product, compact }) {
  const { t } = useLang();
  const [f, setF] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [state, setState] = useState({ busy: false, ok: false, err: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setState({ busy: true, ok: false, err: '' });
    try {
      await api('/messages', { method: 'POST', body: { ...f, product_id: product?.id,
        subject: f.subject || (product ? `Enquiry: ${product.model} ${product.color} ${product.size}` : 'Website enquiry') } });
      setState({ busy: false, ok: true, err: '' });
      setF({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (x) { setState({ busy: false, ok: false, err: x.message }); }
  };
  if (state.ok) return <div className="form-ok">{t('thanks')}</div>;
  return (
    <form className={`enquiry ${compact ? 'compact' : ''}`} onSubmit={submit}>
      <input placeholder={t('name_ph')} required value={f.name} onChange={set('name')} />
      <input placeholder={t('phone_ph')} value={f.phone} onChange={set('phone')} dir="ltr" />
      <input placeholder={t('email_ph')} type="email" value={f.email} onChange={set('email')} dir="ltr" />
      {!product && <input placeholder={t('subject_ph')} value={f.subject} onChange={set('subject')} />}
      <textarea placeholder={product ? t('msg_tile_ph') : t('msg_ph')} required rows={4} value={f.message} onChange={set('message')} />
      {state.err && <p className="error">{state.err}</p>}
      <button className="btn" disabled={state.busy}>{state.busy ? t('sending') : t('send')}</button>
    </form>
  );
}
