import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import StoreLayout from './layouts/StoreLayout';
import CartPage from '../features/cart/pages/CartPage';
import HomePage from '../features/catalogue/pages/HomePage';
import ProductPage from '../features/catalogue/pages/ProductPage';
import NotFoundPage from './pages/NotFoundPage';
import CheckoutPage from '../features/checkout/pages/CheckoutPage';
import OrderConfirmationPage from '../features/orders/pages/OrderConfirmationPage';
import RequireAdmin from '../features/admin/components/RequireAdmin';

const AdminLoginPage = lazy(() => import('../features/admin/pages/AdminLoginPage'));
const AdminLayout = lazy(() => import('../features/admin/components/AdminLayout'));
const AdminProductsPage = lazy(() => import('../features/admin/pages/AdminProductsPage'));
const AdminOrdersPage = lazy(() => import('../features/admin/pages/AdminOrdersPage'));
const AdminProductEditorPage = lazy(() => import('../features/admin/pages/AdminProductEditorPage'));
const AdminOrderDetailPage = lazy(() => import('../features/admin/pages/AdminOrderDetailPage'));
const AdminDeliveryPage = lazy(() => import('../features/admin/pages/AdminDeliveryPage'));
const AdminPaymentsPage = lazy(() => import('../features/admin/pages/AdminPaymentsPage'));
const AdminWhatsAppPage = lazy(() => import('../features/admin/pages/AdminWhatsAppPage'));

export default function AppRouter() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Suspense fallback={<p className="page-shell py-16 text-sm text-[#766a60]">Loading page…</p>}>
        <Routes>
          <Route path="admin/login" element={<AdminLoginPage />} />
          <Route element={<RequireAdmin />}>
            <Route path="admin" element={<AdminLayout />}>
              <Route index element={<AdminProductsPage />} />
              <Route path="products" element={<AdminProductsPage />} />
              <Route path="products/new" element={<AdminProductEditorPage />} />
              <Route path="products/:id/edit" element={<AdminProductEditorPage />} />
              <Route path="orders" element={<AdminOrdersPage />} />
              <Route path="orders/:id" element={<AdminOrderDetailPage />} />
              <Route path="delivery" element={<AdminDeliveryPage />} />
              <Route path="payments" element={<AdminPaymentsPage />} />
              <Route path="whatsapp" element={<AdminWhatsAppPage />} />
            </Route>
          </Route>
          <Route element={<StoreLayout />}>
            <Route index element={<HomePage />} />
            <Route path="products/:slug" element={<ProductPage />} />
            <Route path="cart" element={<CartPage />} />
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="orders/:orderNumber" element={<OrderConfirmationPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}