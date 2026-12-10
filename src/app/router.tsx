import { BrowserRouter, Route, Routes } from 'react-router-dom';
import StoreLayout from './layouts/StoreLayout';
import CartPage from '../features/cart/pages/CartPage';
import HomePage from '../features/catalogue/pages/HomePage';
import ProductPage from '../features/catalogue/pages/ProductPage';
import NotFoundPage from './pages/NotFoundPage';
import CheckoutPage from '../features/checkout/pages/CheckoutPage';
import OrderConfirmationPage from '../features/orders/pages/OrderConfirmationPage';
import AdminLoginPage from '../features/admin/pages/AdminLoginPage';
import AdminLayout from '../features/admin/components/AdminLayout';
import RequireAdmin from '../features/admin/components/RequireAdmin';
import AdminProductsPage from '../features/admin/pages/AdminProductsPage';
import AdminOrdersPage from '../features/admin/pages/AdminOrdersPage';
import AdminProductEditorPage from '../features/admin/pages/AdminProductEditorPage';
import AdminOrderDetailPage from '../features/admin/pages/AdminOrderDetailPage';
import AdminDeliveryPage from '../features/admin/pages/AdminDeliveryPage';
import AdminPaymentsPage from '../features/admin/pages/AdminPaymentsPage';
import AdminWhatsAppPage from '../features/admin/pages/AdminWhatsAppPage';

export default function AppRouter() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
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
    </BrowserRouter>
  );
}