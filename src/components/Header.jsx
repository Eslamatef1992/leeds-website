import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';

export default function Header() {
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
      <Link to="/" className="logo" aria-label="Leeds Ceramic home">
        <span>Leeds</span><small>Ceramic</small>
      </Link>
      <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}><i /><i /></button>
      <nav>
        <NavLink to="/products">Collection</NavLink>
        <NavLink to="/downloads">Downloads</NavLink>
        <NavLink to="/about">About</NavLink>
        <NavLink to="/contact" className="nav-cta">Contact</NavLink>
      </nav>
    </header>
  );
}
