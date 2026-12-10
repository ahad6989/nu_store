import { BrowserRouter, Route, Routes } from 'react-router-dom';
import StoreLayout from './layouts/StoreLayout';
import CartPage from '../features/cart/pages/CartPage';
import HomePage from '../features/catalogue/pages/HomePage';
import ProductPage from '../features/catalogue/pages/ProductPage';
import NotFoundPage from './pages/NotFoundPage';
import CheckoutPage from '../features/checkout/pages/CheckoutPage';
import OrderConfirmationPage from '../features/orders/pages/OrderConfirmationPage';

export default function AppRouter() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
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