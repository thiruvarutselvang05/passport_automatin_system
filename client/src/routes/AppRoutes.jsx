import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '../components/common/ProtectedRoute';
import AdminLayout from '../layouts/AdminLayout';
import ProviderLayout from '../layouts/ProviderLayout';
import UserLayout from '../layouts/UserLayout';

// Public
import LandingPage          from '../pages/LandingPage';
import LoginPage            from '../pages/LoginPage';
import RegisterPage         from '../pages/RegisterPage';
import ForgotPasswordPage   from '../pages/ForgotPasswordPage';
import ResetPasswordPage    from '../pages/ResetPasswordPage';
import OAuthCallbackPage    from '../pages/OAuthCallbackPage';
import ProviderRegisterPage from '../pages/ProviderRegisterPage';

// User
import UserDashboard     from '../pages/UserDashboard';
import UserBooking       from '../pages/UserBooking';
import FindProviders     from '../pages/FindProviders';
import UserAppointments  from '../pages/UserAppointments';
import UserWaitlist      from '../pages/UserWaitlist';
import UserPayments      from '../pages/UserPayments';
import UserNotifications from '../pages/UserNotifications';
import UserProfile       from '../pages/UserProfile';
import UserAnalytics     from '../pages/UserAnalytics';
import ProviderDetail    from '../pages/ProviderDetail';
import BookingCheckout   from '../pages/BookingCheckout';
import FeedbackPage      from '../pages/FeedbackPage';
import SettingsPage      from '../pages/SettingsPage';
import SupportPage       from '../pages/SupportPage';
import DocumentVault     from '../pages/DocumentVault';
import ReferralPage      from '../pages/ReferralPage';
import LoyaltyPoints     from '../pages/LoyaltyPoints';
import SubscriptionPage  from '../pages/SubscriptionPage';
import TwoFactorPage     from '../pages/TwoFactorPage';
import LoginHistoryPage  from '../pages/LoginHistoryPage';
import ChatPage          from '../pages/ChatPage';
import FavouritesPage    from '../pages/FavouritesPage';
import CouponsPage       from '../pages/CouponsPage';
import AvailableSlots    from '../pages/AvailableSlots';
import FAQPage           from '../pages/FAQPage';
import CalendarSync      from '../pages/CalendarSync';
import RecurringBooking  from '../pages/RecurringBooking';
import GroupBooking      from '../pages/GroupBooking';
import BudgetTracker     from '../pages/BudgetTracker';
import FollowUpPage      from '../pages/FollowUpPage';
import PrescriptionPage  from '../pages/PrescriptionPage';
import VideoConsultPage  from '../pages/VideoConsultPage';
import QRCheckinPage     from '../pages/QRCheckinPage';
import NoShowPenaltyPage from '../pages/NoShowPenaltyPage';

// Provider
import ProviderDashboard    from '../pages/ProviderDashboard';
import ProviderSlots        from '../pages/ProviderSlots';
import ProviderAppointments from '../pages/ProviderAppointments';
import ProviderBlackout     from '../pages/ProviderBlackout';
import ProviderAnalytics    from '../pages/ProviderAnalytics';
import ProviderEarnings     from '../pages/ProviderEarnings';
import ProviderProfile      from '../pages/ProviderProfile';
import ProviderServicesPage from '../pages/ProviderServicesPage';
import ProviderWalletPage   from '../pages/ProviderWalletPage';

// Admin
import AdminDashboard   from '../pages/AdminDashboard';
import AdminUsers       from '../pages/AdminUsers';
import AdminProviders   from '../pages/AdminProviders';
import AdminAppointments from '../pages/AdminAppointments';
import AdminAnalytics   from '../pages/AdminAnalytics';
import AdminAuditLog    from '../pages/AdminAuditLog';
import AdminSettings    from '../pages/AdminSettings';
import AdminNotifications from '../pages/AdminNotifications';


const AppRoutes = () => (
  <Routes>
    <Route path="/"                  element={<LandingPage />} />
    <Route path="/login"             element={<LoginPage />} />
    <Route path="/register"          element={<RegisterPage />} />
    <Route path="/forgot-password"   element={<ForgotPasswordPage />} />
    <Route path="/reset-password"    element={<ResetPasswordPage />} />
    <Route path="/oauth/callback"    element={<OAuthCallbackPage />} />
    <Route path="/auth/callback"     element={<OAuthCallbackPage />} />
    <Route path="/register/provider" element={<ProviderRegisterPage />} />

    {/* USER */}
    <Route path="/dashboard" element={<ProtectedRoute allowedRoles={['USER']}><UserLayout /></ProtectedRoute>}>
      <Route index                      element={<UserDashboard />} />
      <Route path="find"                element={<FindProviders />} />
      <Route path="book"                element={<UserBooking />} />


      <Route path="provider/:id"        element={<ProviderDetail />} />
      <Route path="appointments"        element={<UserAppointments />} />
      <Route path="appointments/recurring" element={<RecurringBooking />} />
      <Route path="appointments/group"  element={<GroupBooking />} />
      <Route path="appointments/followup" element={<FollowUpPage />} />
      <Route path="appointments/checkin" element={<QRCheckinPage />} />
      <Route path="appointments/penalties" element={<NoShowPenaltyPage />} />
      <Route path="waitlist"            element={<UserWaitlist />} />
      <Route path="payments"            element={<UserPayments />} />
      <Route path="payments/budget"     element={<BudgetTracker />} />
      <Route path="payments/coupons"    element={<CouponsPage />} />
      <Route path="notifications"       element={<UserNotifications />} />
      <Route path="analytics"           element={<UserAnalytics />} />
      <Route path="profile"             element={<UserProfile />} />
      <Route path="profile/documents"   element={<DocumentVault />} />
      <Route path="profile/prescriptions" element={<PrescriptionPage />} />
      <Route path="checkout"            element={<BookingCheckout />} />
      <Route path="feedback"            element={<FeedbackPage />} />
      <Route path="settings"            element={<SettingsPage />} />
      <Route path="settings/2fa"        element={<TwoFactorPage />} />
      <Route path="settings/sessions"   element={<LoginHistoryPage />} />
      <Route path="settings/calendar"   element={<CalendarSync />} />
      <Route path="support"             element={<SupportPage />} />
      <Route path="support/faq"         element={<FAQPage />} />
      <Route path="referral"            element={<ReferralPage />} />
      <Route path="loyalty"             element={<LoyaltyPoints />} />
      <Route path="subscription"        element={<SubscriptionPage />} />
      <Route path="chat"                element={<ChatPage />} />
      <Route path="slots"               element={<AvailableSlots />} />
      <Route path="favourites"          element={<FavouritesPage />} />
      <Route path="video"               element={<VideoConsultPage />} />
    </Route>

    {/* PROVIDER */}
    <Route path="/provider" element={<ProtectedRoute allowedRoles={['PROVIDER']}><ProviderLayout /></ProtectedRoute>}>
      <Route index                element={<ProviderDashboard />} />
      <Route path="slots"         element={<ProviderSlots />} />
      <Route path="appointments"  element={<ProviderAppointments />} />
      <Route path="blackout"      element={<ProviderBlackout />} />
      <Route path="analytics"     element={<ProviderAnalytics />} />
      <Route path="earnings"      element={<ProviderEarnings />} />
      <Route path="wallet"        element={<ProviderWalletPage />} />
      <Route path="profile"       element={<ProviderProfile />} />
      <Route path="services"      element={<ProviderServicesPage />} />
      <Route path="settings"      element={<SettingsPage />} />
      <Route path="settings/2fa"  element={<TwoFactorPage />} />
      <Route path="chat"          element={<ChatPage />} />
      <Route path="prescriptions" element={<PrescriptionPage />} />
      <Route path="video"         element={<VideoConsultPage />} />
    </Route>

    {/* ADMIN */}
    <Route path="/admin" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminLayout /></ProtectedRoute>}>
      <Route index                    element={<AdminDashboard />} />
      <Route path="users"             element={<AdminUsers />} />
      <Route path="providers"         element={<AdminProviders />} />
      <Route path="appointments"      element={<AdminAppointments />} />
      <Route path="analytics"         element={<AdminAnalytics />} />
      <Route path="audit"             element={<AdminAuditLog />} />
      <Route path="settings"          element={<AdminSettings />} />
      <Route path="notifications"     element={<AdminNotifications />} />
    </Route>

    <Route path="*" element={<Navigate to="/login" replace />} />
  </Routes>
);

export default AppRoutes;
