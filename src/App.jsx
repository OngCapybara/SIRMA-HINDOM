import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import FloatingChatBtn from './components/FloatingChatBtn';
import ProtectedRoute from './components/ProtectedRoute';

import LandingPage from './pages/LandingPage';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import KatalogPage from './pages/KatalogPage';

import AdminDashboard from './pages/AdminDashboard';


function MainLayout({ onOpenChat }) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>
      <Footer />
      <FloatingChatBtn onClick={onOpenChat} />
    </div>
  );
}

export default function App() {
  const handleOpenChat = () => {
    console.log('Membuka widget chat HINDOM...');
  };

  return (
    <Router>
      <Routes>
        <Route element={<MainLayout onOpenChat={handleOpenChat} />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/katalog" element={<KatalogPage />} />
        </Route>

        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}