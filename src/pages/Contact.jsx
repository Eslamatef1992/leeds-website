import { useSettings } from '../lib/settings';
import { useLang } from '../lib/i18n';
import EnquiryForm from '../components/EnquiryForm';
import Social from '../components/Social';

export default function Contact() {
  const s = useSettings();
  const { t, pick } = useLang();
  // Texts set by the super admin, with the built-in wording as fallback
  const txt = (key, fallback) => pick(s, key) || t(fallback);
  // Map: the API turns any Google Maps link into an embed URL; older settings may hold an embed URL directly
  const isEmbed = (u) => /^https:\/\/(www\.)?google\.[a-z.]+\/maps(\/embed|\?.*output=embed)/.test(u || '');
  const mapSrc = isEmbed(s.map_embed) ? s.map_embed : isEmbed(s.map_embed_url) ? s.map_embed_url : '';
  const dirLink = /^https:\/\//.test(s.map_directions || '') ? s.map_directions : '';
  return (
    <div className="page">
      <header className="page-hero small">
        <p className="eyebrow">{txt('contact_eyebrow', 'contact')}</p>
        <h1>{txt('contact_title', 'contact_title')}</h1>
        <p className="lead">{txt('contact_lead', 'contact_lead')}</p>
      </header>
      <div className="contact-grid">
        <div className="contact-info">
          {s.contact_phone && <div><h4>{txt('contact_label_phone', 'phone')}</h4><a href={`tel:${s.contact_phone}`} dir="ltr">{s.contact_phone}</a></div>}
          {s.contact_whatsapp && <div><h4>{txt('contact_label_whatsapp', 'whatsapp')}</h4><a href={`https://wa.me/${s.contact_whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">{t('chat')}</a></div>}
          {s.contact_email && <div><h4>{txt('contact_label_email', 'email')}</h4><a href={`mailto:${s.contact_email}`}>{s.contact_email}</a></div>}
          {pick(s, 'contact_address') && <div><h4>{txt('contact_label_showroom', 'showroom')}</h4><p className="pre">{pick(s, 'contact_address')}</p></div>}
          {pick(s, 'opening_hours') && <div><h4>{txt('contact_label_hours', 'hours')}</h4><p className="pre">{pick(s, 'opening_hours')}</p></div>}
          <Social settings={s} />
        </div>
        <div className="contact-form"><EnquiryForm /></div>
      </div>
      {mapSrc && <iframe className="map" title="Map" src={mapSrc} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />}
      {dirLink && (
        <div className="map-actions"><a className="btn" href={dirLink} target="_blank" rel="noopener noreferrer">{t('directions')}</a></div>
      )}
    </div>
  );
}
