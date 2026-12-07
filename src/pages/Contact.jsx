import { useSettings } from '../lib/settings';
import { useLang } from '../lib/i18n';
import EnquiryForm from '../components/EnquiryForm';
import Social from '../components/Social';

export default function Contact() {
  const s = useSettings();
  const { t, pick } = useLang();
  return (
    <div className="page">
      <header className="page-hero small">
        <p className="eyebrow">{t('contact')}</p>
        <h1>{t('contact_title')}</h1>
        <p className="lead">{t('contact_lead')}</p>
      </header>
      <div className="contact-grid">
        <div className="contact-info">
          {s.contact_phone && <div><h4>{t('phone')}</h4><a href={`tel:${s.contact_phone}`} dir="ltr">{s.contact_phone}</a></div>}
          {s.contact_whatsapp && <div><h4>{t('whatsapp')}</h4><a href={`https://wa.me/${s.contact_whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">{t('chat')}</a></div>}
          {s.contact_email && <div><h4>{t('email')}</h4><a href={`mailto:${s.contact_email}`}>{s.contact_email}</a></div>}
          {pick(s, 'contact_address') && <div><h4>{t('showroom')}</h4><p className="pre">{pick(s, 'contact_address')}</p></div>}
          {pick(s, 'opening_hours') && <div><h4>{t('hours')}</h4><p className="pre">{pick(s, 'opening_hours')}</p></div>}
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
