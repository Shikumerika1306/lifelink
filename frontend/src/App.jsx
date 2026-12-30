import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import Main from './pages/Main';
import About from './pages/About';
import FindBlood from './pages/FindBlood';
import DonorRegister from './pages/DonorRegister';
import ReceiverRegister from './pages/ReceiverRegister';
import OrganizationRegister from './pages/OrganizationRegister';
import Login from './pages/Login';
import { FaqsPage, ContactPage, TermsPage, PrivacyPage } from './pages/InfoPages';

import DonorDashboard from './pages/dashboards/DonorDashboard';
import ReceiverDashboard from './pages/dashboards/ReceiverDashboard';
import OrganizationDashboard from './pages/dashboards/OrganizationDashboard';
import AdminDashboard from './pages/dashboards/AdminDashboard';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-[#F8F8FA] text-[#202124]">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Main />} />
              <Route path="/about" element={<About />} />
              <Route path="/findblood" element={<FindBlood />} />
              <Route path="/register/donor" element={<DonorRegister />} />
              <Route path="/register/receiver" element={<ReceiverRegister />} />
              <Route path="/register/organization" element={<OrganizationRegister />} />
              <Route path="/login" element={<Login />} />
              <Route path="/faqs" element={<FaqsPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />

              <Route
                path="/dashboard/donor"
                element={
                  <ProtectedRoute allowedRoles={['donor']}>
                    <DonorDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/receiver"
                element={
                  <ProtectedRoute allowedRoles={['receiver']}>
                    <ReceiverDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/organization"
                element={
                  <ProtectedRoute allowedRoles={['organization']}>
                    <OrganizationDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
