import { useSettings } from '../lib/settings';
import EnquiryForm from '../components/EnquiryForm';
import Social from '../components/Social';

export default function Contact() {
  const s = useSettings();
  return (
    <div className="page">
      <header className="page-hero small">
        <p className="eyebrow">Contact</p>
        <h1>Let’s talk surfaces</h1>
        <p className="lead">Ask for prices, samples or technical advice. We usually reply within one working day.</p>
      </header>
      <div className="contact-grid">
        <div className="contact-info">
          {s.contact_phone && <div><h4>Phone</h4><a href={`tel:${s.contact_phone}`}>{s.contact_phone}</a></div>}
          {s.contact_whatsapp && <div><h4>WhatsApp</h4><a href={`https://wa.me/${s.contact_whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">Chat with us</a></div>}
          {s.contact_email && <div><h4>Email</h4><a href={`mailto:${s.contact_email}`}>{s.contact_email}</a></div>}
          {s.contact_address && <div><h4>Showroom</h4><p className="pre">{s.contact_address}</p></div>}
          {s.opening_hours && <div><h4>Opening hours</h4><p className="pre">{s.opening_hours}</p></div>}
          <Social settings={s} />
        </div>
        <div className="contact-form"><EnquiryForm /></div>
      </div>
      {s.map_embed_url && /^https:\/\/(www\.)?google\.com\/maps\/embed/.test(s.map_embed_url) && (
        <iframe className="map" title="Map" src={s.map_embed_url} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
      )}
    </div>
  );
}
