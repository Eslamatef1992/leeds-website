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

const TITLES = { '/': 'Leeds Ceramic | Porcelain Tiles in Kuwait', '/products': 'Collection | Leeds Ceramic', '/downloads': 'Downloads | Leeds Ceramic', '/about': 'About | Leeds Ceramic', '/contact': 'Contact | Leeds Ceramic' };

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { if (TITLES[pathname]) document.title = TITLES[pathname]; if (!pathname.startsWith('/products/')) window.scrollTo(0, 0); }, [pathname]);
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
