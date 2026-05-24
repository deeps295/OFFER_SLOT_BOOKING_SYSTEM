import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './index.css';

// Layouts
import { MainLayout } from './layouts/MainLayout';
import { AdminLayout } from './layouts/AdminLayout';

// Public Pages
import { Home } from './pages/public/Home';
import { OfferListing } from './pages/public/OfferListing';
import { OfferDetail } from './pages/public/OfferDetail';
import { BookingConfirmation } from './pages/public/BookingConfirmation';

// Admin Pages
import { Login } from './pages/admin/Login';
import { Dashboard } from './pages/admin/Dashboard';
import { ManageOffers } from './pages/admin/ManageOffers';
import { CreateOffer } from './pages/admin/CreateOffer';
import { ManageSlots } from './pages/admin/ManageSlots';
import { ManageBookings } from './pages/admin/ManageBookings';
import { BusinessProfile } from './pages/admin/BusinessProfile';
import { Analytics } from './pages/admin/Analytics';

// Toast Provider
import { ToastProvider } from './hooks/useToast';

const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AdminLayout>{children}</AdminLayout>
);

const App: React.FC = () => (
  <BrowserRouter>
    <ToastProvider>
      <Routes>
        {/* Public Routes - use Outlet-based MainLayout */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/offers" element={<OfferListing />} />
          <Route path="/offers/:id" element={<OfferDetail />} />
          <Route path="/booking/confirmation" element={<BookingConfirmation />} />
          <Route path="/lookup" element={<BookingConfirmation />} />
        </Route>

        {/* Admin Auth - standalone page */}
        <Route path="/admin/login" element={<Login />} />

        {/* Admin Routes - AdminLayout wraps children directly */}
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="/admin/dashboard" element={<AdminRoute><Dashboard /></AdminRoute>} />
        <Route path="/admin/offers" element={<AdminRoute><ManageOffers /></AdminRoute>} />
        <Route path="/admin/offers/create" element={<AdminRoute><CreateOffer /></AdminRoute>} />
        <Route path="/admin/offers/edit/:id" element={<AdminRoute><CreateOffer /></AdminRoute>} />
        <Route path="/admin/slots" element={<AdminRoute><ManageSlots /></AdminRoute>} />
        <Route path="/admin/bookings" element={<AdminRoute><ManageBookings /></AdminRoute>} />
        <Route path="/admin/profile" element={<AdminRoute><BusinessProfile /></AdminRoute>} />
        <Route path="/admin/analytics" element={<AdminRoute><Analytics /></AdminRoute>} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ToastProvider>
  </BrowserRouter>
);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
