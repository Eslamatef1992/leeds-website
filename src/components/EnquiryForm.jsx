import { useState } from 'react';
import { api } from '../api';

export default function EnquiryForm({ product, compact }) {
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
  if (state.ok) return <div className="form-ok">Thank you. Our team will get back to you shortly.</div>;
  return (
    <form className={`enquiry ${compact ? 'compact' : ''}`} onSubmit={submit}>
      <input placeholder="Your name *" required value={f.name} onChange={set('name')} />
      <input placeholder="Phone" value={f.phone} onChange={set('phone')} />
      <input placeholder="Email" type="email" value={f.email} onChange={set('email')} />
      {!product && <input placeholder="Subject" value={f.subject} onChange={set('subject')} />}
      <textarea placeholder={product ? 'Quantity (m²), project details…' : 'How can we help? *'} required rows={4} value={f.message} onChange={set('message')} />
      {state.err && <p className="error">{state.err}</p>}
      <button className="btn" disabled={state.busy}>{state.busy ? 'Sending…' : 'Send enquiry'}</button>
    </form>
  );
}
