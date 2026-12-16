import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Bell,
  ChevronDown,
  LogOut,
  ExternalLink,
  Settings,
} from 'lucide-react';
import { logoutUser } from '../../services/authService';

export default function AdminNavbar({
  adminProfile,
  pendingPaymentsCount = 0,
}) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogout = async () => {
    await logoutUser();
    setMenuOpen(false);
    navigate('/login');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/admin/kamar?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200/80">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Kiri: Logo Brand & Badge Lokasi Online */}
        <div className="flex items-center gap-4">
          <Link to="/admin/dashboard" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-white font-extrabold text-lg shadow-2xs">
              H
            </div>
            <span className="font-extrabold text-primary text-lg tracking-tight">
              HINDOM
            </span>
          </Link>

          <div className="hidden md:inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-50 border border-slate-200/80 text-[11px] font-medium text-slate-600">
            <span>Pesisir Barat, Lampung</span>
            <span className="text-slate-300">•</span>
            <span className="inline-flex items-center gap-1 font-bold text-emerald-600">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Online
            </span>
          </div>
        </div>

        {/* Kanan: Search Bar, Notifikasi, & Profil Ibu Tuti */}
        <div className="flex items-center gap-3 sm:gap-4">
          <form
            onSubmit={handleSearchSubmit}
            className="hidden sm:flex items-center relative w-64 lg:w-80"
          >
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kamar, nomor sewa, atau transaksi..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-primary transition-colors"
            />
          </form>

          {/* Lonceng Notifikasi Transaksi */}
          <Link
            to="/admin/transaksi"
            aria-label="Notifikasi Transaksi"
            className="p-2 rounded-full text-slate-600 hover:text-primary hover:bg-slate-50 transition-colors relative"
          >
            <Bell className="w-5 h-5" />
            {pendingPaymentsCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
            )}
          </Link>

          <div className="h-6 w-px bg-slate-200 hidden sm:block" />

          {/* Dropdown Profil Admin */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-full hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center uppercase shrink-0">
                {adminProfile?.name?.charAt(0) || 'T'}
              </div>
              <div className="hidden sm:flex flex-col text-left leading-tight">
                <span className="text-xs font-extrabold text-slate-900">
                  {adminProfile?.name || 'Ibu Tuti'}
                </span>
                <span className="text-[10px] font-medium text-slate-400">
                  Pengelola Admin
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl border border-slate-200 shadow-lg py-1.5 z-50">
                <Link
                  to="/"
                  target="_blank"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <span>Lihat Web Publik</span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                </Link>

                <Link
                  to="/admin/pengaturan"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <Settings className="w-3.5 h-3.5 text-slate-400" />
                  <span>Pengaturan Admin</span>
                </Link>

                <div className="my-1 border-t border-slate-100" />

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Keluar</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}