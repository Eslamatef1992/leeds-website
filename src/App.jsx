import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Downloads from './pages/Downloads';
import About from './pages/About';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';
import { useLang } from './lib/i18n';

const TITLES = { '/': 'nav_home', '/products': 'nav_collection', '/downloads': 'nav_downloads', '/about': 'nav_about', '/contact': 'nav_contact' };

export default function App() {
  const { pathname } = useLocation();
  const { t, lang } = useLang();
  useEffect(() => { if (!pathname.startsWith('/products/')) window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    if (TITLES[pathname]) document.title = pathname === '/' ? (lang === 'ar' ? 'ليدز سيراميك | بلاط بورسلان في الكويت' : 'Leeds Ceramic | Porcelain Tiles in Kuwait') : `${t(TITLES[pathname])} | Leeds Ceramic`;
  }, [pathname, lang]);
  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:slug" element={<ProductDetail />} />
          <Route path="/downloads" element={<Downloads />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
