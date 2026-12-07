import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useLang } from '../lib/i18n';
import HeaderSearch from './HeaderSearch';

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
  const overHero = loc.pathname === '/' && !solid;
  return (
    <header className={`site-header ${overHero ? 'over-hero' : 'solid'} ${open ? 'open' : ''}`}>
      <Link to="/" className="logo" aria-label="Leeds Ceramic">
        <span>Leeds</span><small>Ceramic</small>
      </Link>
      <nav>
        <NavLink to="/products">{t('nav_collection')}</NavLink>
        <NavLink to="/downloads">{t('nav_downloads')}</NavLink>
        <NavLink to="/about">{t('nav_about')}</NavLink>
        <NavLink to="/contact" className="nav-cta">{t('nav_contact')}</NavLink>
      </nav>
      <div className="header-end">
        <HeaderSearch />
        <button className="lang-switch" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} aria-label="Language">
          <span className="desktop-only">{lang === 'ar' ? 'English' : 'العربية'}</span><span className="mobile-only">{lang === 'ar' ? 'EN' : 'ع'}</span>
        </button>
        <button className="burger" aria-label={t('menu')} onClick={() => setOpen(!open)}><i /><i /></button>
      </div>
    </header>
  );
}
