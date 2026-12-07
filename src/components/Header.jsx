import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useLang } from '../lib/i18n';

export default function Header() {
  const { t, lang, setLang } = useLang();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <header className={`site-header ${solid || loc.pathname !== '/' ? 'solid' : ''} ${open ? 'open' : ''}`}>
      <Link to="/" className="logo" aria-label="Leeds Ceramic">
        <span>Leeds</span><small>Ceramic</small>
      </Link>
      <div className="header-end">
        <button className="lang-switch mobile-only" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>{lang === 'ar' ? 'EN' : 'ع'}</button>
        <button className="burger" aria-label={t('menu')} onClick={() => setOpen(!open)}><i /><i /></button>
      </div>
      <nav>
        <NavLink to="/products">{t('nav_collection')}</NavLink>
        <NavLink to="/downloads">{t('nav_downloads')}</NavLink>
        <NavLink to="/about">{t('nav_about')}</NavLink>
        <NavLink to="/contact" className="nav-cta">{t('nav_contact')}</NavLink>
        <button className="lang-switch desktop-only" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} aria-label="Language">
          {lang === 'ar' ? 'English' : 'العربية'}
        </button>
      </nav>
    </header>
  );
}
