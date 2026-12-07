import { Link } from 'react-router-dom';
import { useSettings } from '../lib/settings';
import Social from './Social';

export default function Footer() {
  const s = useSettings();
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div>
          <div className="logo big"><span>Leeds</span><small>Ceramic</small></div>
          <p className="muted">{s.hero_subtitle}</p>
          <Social settings={s} />
        </div>
        <div>
          <h4>Explore</h4>
          <Link to="/products">Collection</Link>
          <Link to="/products?effect=TRAVERTINE">Travertine</Link>
          <Link to="/products?effect=STONE">Stone</Link>
          <Link to="/products?effect=WOOD">Wood</Link>
          <Link to="/downloads">Downloads</Link>
        </div>
        <div>
          <h4>Contact</h4>
          {s.contact_phone && <a href={`tel:${s.contact_phone}`}>{s.contact_phone}</a>}
          {s.contact_email && <a href={`mailto:${s.contact_email}`}>{s.contact_email}</a>}
          {s.contact_address && <p className="muted pre">{s.contact_address}</p>}
        </div>
        <div>
          <h4>Visit</h4>
          {s.opening_hours ? <p className="muted pre">{s.opening_hours}</p> : <p className="muted">Showroom visits by appointment.</p>}
          <Link to="/contact">Book a visit →</Link>
        </div>
      </div>
      <div className="copy">
        <span>© {new Date().getFullYear()} Leeds Ceramic. All rights reserved.</span>
        <a href="https://teknulugy.com" target="_blank" rel="noopener" className="powered">Powered by <b>Teknulugy</b></a>
      </div>
      {s.contact_whatsapp && (
        <a className="whatsapp" href={`https://wa.me/${s.contact_whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" aria-label="WhatsApp">
          <svg viewBox="0 0 24 24" width="26" height="26"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5 0a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3a.5.5 0 0 0 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.6 11.6 0 0 0 4.5 3.9c1.7.7 2.3.8 3.1.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.5-.3Z"/></svg>
        </a>
      )}
    </footer>
  );
}
