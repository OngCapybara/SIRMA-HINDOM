import { NavLink, Link } from 'react-router-dom';
import { Bell } from 'lucide-react';

export default function Navbar() {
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

        {/* Aksi Kanan (Notifikasi & Auth) */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label="Notifikasi"
            className="p-2 text-slate-600 hover:text-primary hover:bg-slate-50 rounded-full transition-colors relative"
          >
            <Bell className="w-5 h-5" />
          </button>

          <Link
            to="/login"
            className="bg-primary hover:bg-primary-hover text-white text-sm font-semibold px-5 py-2.5 rounded-lg shadow-sm transition-all"
          >
            Masuk / Register
          </Link>
        </div>
      </div>
    </header>
  );
}