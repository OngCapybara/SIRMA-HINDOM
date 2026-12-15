import { useEffect, useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  LogOut,
  ChevronDown,
  LayoutDashboard,
  Receipt,
} from 'lucide-react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { logoutUser } from '../services/authService';

export default function Navbar() {
  const navigate = useNavigate();
  const [userProfile, setUserProfile] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const snap = await getDoc(doc(db, 'Users', user.uid));
        if (snap.exists()) {
          setUserProfile(snap.data());
        } else {
          setUserProfile({
            name: user.displayName || user.email.split('@')[0],
            role: 'guest',
          });
        }
      } else {
        setUserProfile(null);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    await logoutUser();
    setMenuOpen(false);
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `relative py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'text-primary font-semibold after:content-[""] after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-primary after:rounded-full'
        : 'text-slate-600 hover:text-primary'
    }`;

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Logo Brand */}
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white font-bold text-xl shadow-sm">
            H
          </div>
          <div className="flex flex-col leading-tight">
            <span className="font-bold text-primary text-lg tracking-tight">HINDOM</span>
            <span className="text-[11px] text-slate-500 font-medium">Pesisir Barat</span>
          </div>
        </Link>

        {/* Menu Navigasi Tengah */}
        <nav className="hidden md:flex items-center gap-8">
          <NavLink to="/" className={navLinkClass}>
            Beranda
          </NavLink>
          <NavLink to="/katalog" className={navLinkClass}>
            Katalog Kamar
          </NavLink>
          <NavLink to="/status-sewa" className={navLinkClass}>
            Status Sewa
          </NavLink>
        </nav>

        {/* Aksi Kanan */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label="Notifikasi"
            className="p-2 text-slate-600 hover:text-primary hover:bg-slate-50 rounded-full transition-colors relative"
          >
            <Bell className="w-5 h-5" />
          </button>

          {userProfile ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-full hover:bg-slate-50 border border-slate-200/70 transition-colors cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center uppercase">
                  {userProfile.name?.charAt(0) || 'U'}
                </div>
                <div className="hidden sm:flex flex-col text-left leading-tight">
                  <span className="text-xs font-bold text-slate-900">{userProfile.name}</span>
                  <span className="text-[10px] text-slate-400 capitalize">
                    {userProfile.role === 'admin' ? 'Admin Pengelola' : 'Penyewa'}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl border border-slate-200 shadow-lg py-1.5 z-50">
                  {userProfile.role === 'admin' && (
                    <Link
                      to="/admin/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="block px-4 py-2 text-xs font-semibold text-primary hover:bg-slate-50"
                    >
                      Panel Admin
                    </Link>
                  )}

                  <Link
                    to="/dashboard"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <LayoutDashboard className="w-4 h-4 text-primary" />
                    <span>Dashboard Saya</span>
                  </Link>

                  <Link
                    to="/status-sewa"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <Receipt className="w-4 h-4 text-slate-500" />
                    <span>Status Sewa Saya</span>
                  </Link>
                  
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Keluar</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="bg-primary hover:bg-primary-hover text-white text-sm font-semibold px-5 py-2.5 rounded-lg shadow-sm transition-all"
            >
              Masuk / Register
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}