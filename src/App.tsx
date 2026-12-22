import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout, ScrollTop } from './Layout';
import { StoreProvider } from './store';
import { Home } from './pages/Home';
import { Catalog } from './pages/Catalog';
import { ProductPage } from './pages/Product';
import { LookPage } from './pages/Look';
import { AddressStep, Cart, PaymentStep, ReviewStep } from './pages/Checkout';
import { Forgot, Login, Otp, Signup } from './pages/Auth';
import { Addresses, Cards, Notifications, Orders, Personal, ProfileLayout, Settings, Wishlist } from './pages/Profile';
import { Info } from './pages/Info';
import { Blog, Post } from './pages/Blog';
import { Head } from './Head';

/** Общее для браузера и сборки готового HTML. Роутер снаружи: BrowserRouter или StaticRouter. */
export const App = () => (
  <StoreProvider><Head /><ScrollTop />
    <Routes>
      <Route path="/login" element={<Login />} /><Route path="/signup" element={<Signup />} />
      <Route path="/forgot" element={<Forgot />} /><Route path="/otp" element={<Otp />} />
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="catalog/*" element={<Catalog />} />
        <Route path="product/:id" element={<ProductPage />} />
        <Route path="look" element={<LookPage />} />
        <Route path="cart" element={<Cart />} />
        <Route path="checkout" element={<Navigate to="/checkout/address" replace />} />
        <Route path="checkout/address" element={<AddressStep />} />
        <Route path="checkout/payment" element={<PaymentStep />} />
        <Route path="checkout/review" element={<ReviewStep />} />
        <Route path="profile" element={<ProfileLayout />}>
          <Route index element={<Personal />} /><Route path="orders" element={<Orders />} /><Route path="wishlist" element={<Wishlist />} />
          <Route path="addresses" element={<Addresses />} /><Route path="cards" element={<Cards />} />
          <Route path="notifications" element={<Notifications />} /><Route path="settings" element={<Settings />} />
        </Route>
        <Route path="blog" element={<Blog />} /><Route path="blog/:slug" element={<Post />} />
        <Route path="*" element={<Info />} />
      </Route>
    </Routes>
  </StoreProvider>
);
