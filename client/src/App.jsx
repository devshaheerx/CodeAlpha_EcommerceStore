import { useEffect } from 'react';
import { Route, Routes, useLocation, useNavigationType } from 'react-router';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import RequireLogin from './components/RequireLogin.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import NotFound from './pages/NotFound.jsx';
import Orders from './pages/Orders.jsx';
import ProductPage from './pages/ProductPage.jsx';
import Shop from './pages/Shop.jsx';

export default function App() {
  const { pathname, key } = useLocation();
  const navigationType = useNavigationType();

  // Start new pages at the top. The Back button ("POP") keeps the browser's own position.
  useEffect(() => {
    if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  return (
    <>
      <Header />
      <main className="flex-1">
        <div className="wrap">
          <Routes>
            {/* A new key on each visit makes the shop read its filters from the address again */}
            <Route path="/" element={<Shop key={key} />} />
            <Route path="/product/:id" element={<ProductPage />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/login" element={<AuthPage key="login" mode="login" />} />
            <Route path="/register" element={<AuthPage key="register" mode="register" />} />
            <Route element={<RequireLogin />}>
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/orders" element={<Orders />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </main>
      <Footer />
    </>
  );
}
