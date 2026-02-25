import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Header from './components/common/Header';
import Footer from './components/common/Footer';

// Page imports
import HomepagePage from './pages/Homepage/HomepagePage';
import AboutPage from './pages/About/AboutPage';
import ContactPage from './pages/Contact/ContactPage';
import PricingPage from './pages/Pricing/PricingPage';
import LoginPage from './pages/Login/LoginPage';
import SignUpPage from './pages/SignUp/SignUpPage';
import MembershipPage from './pages/Membership/MembershipPage';
import ForIndividualsPage from './pages/ForIndividuals/ForIndividualsPage';
import ForBusinessesPage from './pages/ForBusinesses/ForBusinessesPage';
import ForEmployersPage from './pages/ForEmployers/ForEmployersPage';
import ForAssociationsPage from './pages/ForAssociations/ForAssociationsPage';
import BrowseDiscountsPage from './pages/BrowseDiscounts/BrowseDiscountsPage';
import AdvertisePage from './pages/Advertise/AdvertisePage';
import CategoriesPage from './pages/Categories/CategoriesPage';
import CategoryDetailPage from './pages/Categories/CategoryDetailPage';
import TravelPage from './pages/Travel/TravelPage';
import CertificatesPage from './pages/Certificates/CertificatesPage';
import DiscountsPage from './pages/Discounts/DiscountsPage';
import BusinessProfilePage from './pages/BusinessProfile/BusinessProfilePage';
import MemberDashboardPage from './pages/MemberDashboard/MemberDashboardPage';
import BusinessDashboardPage from './pages/BusinessDashboard/BusinessDashboardPage';
import EmployerDashboardPage from './pages/EmployerDashboard/EmployerDashboardPage';
import AssociationDashboardPage from './pages/AssociationDashboard/AssociationDashboardPage';
import AdminDashboardPage from './pages/AdminDashboard/AdminDashboardPage';
import B2BDashboardPage from './pages/B2BDashboard/B2BDashboardPage';
import AuthCallbackPage from './pages/Auth/AuthCallbackPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 pt-20">
          <Routes>
            {/* Public pages */}
            <Route path="/" element={<HomepagePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/sign-up" element={<SignUpPage />} />
            <Route path="/membership" element={<MembershipPage />} />
            <Route path="/for-individuals" element={<ForIndividualsPage />} />
            <Route path="/for-businesses" element={<ForBusinessesPage />} />
            <Route path="/for-employers" element={<ForEmployersPage />} />
            <Route path="/for-associations" element={<ForAssociationsPage />} />
            <Route path="/browse-discounts" element={<BrowseDiscountsPage />} />
            <Route path="/advertise" element={<AdvertisePage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/categoriespages/:category" element={<CategoryDetailPage />} />

            {/* Member-only pages */}
            <Route path="/travel" element={<TravelPage />} />
            <Route path="/certificates" element={<CertificatesPage />} />
            <Route path="/discounts" element={<DiscountsPage />} />
            <Route path="/business-profile/:id" element={<BusinessProfilePage />} />
            <Route path="/member-dashboard" element={<MemberDashboardPage />} />
            <Route path="/business-dashboard" element={<BusinessDashboardPage />} />
            <Route path="/employer-dashboard" element={<EmployerDashboardPage />} />
            <Route path="/association-dashboard" element={<AssociationDashboardPage />} />
            <Route path="/admin-dashboard" element={<AdminDashboardPage />} />
            <Route path="/b2b-dashboard" element={<B2BDashboardPage />} />

            {/* Auth callback */}
            <Route path="/auth/callback" element={<AuthCallbackPage />} />

            {/* 404 */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </AuthProvider>
  );
}
