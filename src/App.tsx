import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { HomePage } from '@/pages/HomePage';
import { MenuPage } from '@/pages/MenuPage';
import { LoginPage } from '@/pages/LoginPage';
import { AdminPage } from '@/pages/AdminPage';
import { OrderViewPage } from '@/pages/OrderViewPage';
import { Toaster } from '@/components/ui/sonner';
import { CartProvider } from '@/contexts/CartContext';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
function App() {
  return (
    <HelmetProvider>
      <CartProvider>
        <Router>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/menu/:slug" element={<MenuPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/pedido/:token" element={<OrderViewPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
          </Routes>
          <Toaster />
        </Router>
      </CartProvider>
    </HelmetProvider>
  );
}

export default App;