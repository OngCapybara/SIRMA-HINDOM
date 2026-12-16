import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BedDouble,
  Receipt,
  MessageSquare,
  Settings,
  HelpCircle,
  LogOut,
  Plus,
} from 'lucide-react';
import { logoutUser } from '../../services/authService';

export default function AdminSidebar({
  adminProfile,
  pendingPaymentsCount = 0,
  unreadChatsCount = 0,
  onOpenAddRoom,
}) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logoutUser();
    navigate('/login');
  };

  const menus = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/kamar', label: 'Kelola Kamar', icon: BedDouble },
    {
      to: '/admin/transaksi',
      label: 'Transaksi',
      icon: Receipt,
      badge: pendingPaymentsCount > 0 ? pendingPaymentsCount : null,
      badgeColor: 'bg-amber-500',
    },
    {
      to: '/admin/obrolan',
      label: 'Pusat Obrolan',
      icon: MessageSquare,
      badge: unreadChatsCount > 0 ? unreadChatsCount : null,
      badgeColor: 'bg-rose-500',
    },
    { to: '/admin/pengaturan', label: 'Pengaturan', icon: Settings },
  ];

  return (
    <aside className="w-full lg:w-64 shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200/80 p-4 flex flex-col justify-between lg:min-h-[calc(100vh-5rem)]">
      <div>
        {/* Kartu Profil Ibu Tuti */}
        <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-primary text-white font-bold text-sm flex items-center justify-center shrink-0">
            {adminProfile?.name?.charAt(0)?.toUpperCase() || 'T'}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-slate-900 truncate">
              {adminProfile?.name || 'Ibu Tuti'}
            </p>
            <p className="text-[10px] text-slate-500 truncate">
              Pesisir Barat Management
            </p>
            <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[9px] font-bold">
              Admin Utama
            </span>
          </div>
        </div>

        {/* Tombol + Tambah Kamar */}
        {onOpenAddRoom && (
          <button
            type="button"
            onClick={onOpenAddRoom}
            className="w-full mb-4 py-2.5 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-sm shadow-blue-600/20 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Kamar</span>
          </button>
        )}

        {/* Menu Navigasi */}
        <nav className="space-y-1">
          {menus.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-primary-light text-primary'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </span>
                {item.badge && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-white text-[10px] font-bold ${item.badgeColor}`}
                  >
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Menu Bawah */}
      <div className="pt-6 mt-6 border-t border-slate-100 space-y-1">
        <NavLink
          to="/admin/obrolan"
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-colors"
        >
          <HelpCircle className="w-4 h-4" />
          <span>Bantuan</span>
        </NavLink>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  );
}