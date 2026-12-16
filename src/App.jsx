import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ChatWidget from './components/ChatWidget';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

import LandingPage from './pages/LandingPage';
import KatalogPage from './pages/KatalogPage';
import StatusSewaPage from './pages/StatusSewaPage';
import TenantDashboardPage from './pages/TenantDashboardPage';

import AdminLayout from './components/admin/AdminLayout';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminRoomsPage from './pages/admin/AdminRoomsPage';
import AdminTransactionsPage from './pages/admin/AdminTransactionsPage';
import AdminChatPage from './pages/admin/AdminChatPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';

function MainLayout() {
  const [isChatOpen, setIsChatOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 flex flex-col">
        <Outlet context={{ openChat: () => setIsChatOpen(true) }} />
      </main>
      <Footer />
      <ChatWidget
        isOpen={isChatOpen}
        onToggle={() => setIsChatOpen((prev) => !prev)}
      />
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/katalog" element={<KatalogPage />} />
          <Route path="/status-sewa" element={<StatusSewaPage />} />
          <Route path="/dashboard" element={<TenantDashboardPage />} />
        </Route>

        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route path="/admin" element={<AdminLayout />}>
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="kamar" element={<AdminRoomsPage />} />
          <Route path="transaksi" element={<AdminTransactionsPage />} />
          <Route path="obrolan" element={<AdminChatPage />} />
          <Route path="pengaturan" element={<AdminSettingsPage />} />
        </Route>
      </Routes>
    </Router>
  );
}