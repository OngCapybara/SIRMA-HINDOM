import {
  LayoutDashboard,
  BedDouble,
  Receipt,
  MessageSquare,
  Settings,
  HelpCircle,
  LogOut,
} from 'lucide-react';

export default function TenantSidebar({
  userProfile,
  hasActiveRent,
  activeMenu,
  onSelectMenu,
  unreadChatCount,
  onLogout,
}) {
  const sidebarMenus = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'kamar', label: 'Kamar Saya', icon: BedDouble },
    { id: 'transaksi', label: 'Transaksi', icon: Receipt },
    {
      id: 'obrolan',
      label: 'Pusat Obrolan',
      icon: MessageSquare,
      badge: unreadChatCount > 0 ? unreadChatCount : null,
    },
    { id: 'pengaturan', label: 'Pengaturan', icon: Settings },
  ];

  return (
    <aside className="w-full lg:w-64 shrink-0 bg-white rounded-3xl border border-slate-200/80 p-4 flex flex-col justify-between shadow-2xs self-start lg:min-h-[660px]">
      <div>
        {/* Kartu Profil Mini */}
        <div className="p-3 rounded-2xl bg-slate-50/90 border border-slate-100 flex items-center gap-3 mb-5">
          {userProfile.photoURL ? (
            <img
              src={userProfile.photoURL}
              alt={userProfile.name}
              className="w-10 h-10 rounded-full object-cover shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-primary text-white font-bold text-sm flex items-center justify-center shrink-0">
              {userProfile.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-slate-900 truncate">
              {userProfile.name}
            </p>
            <p className="text-[11px] font-semibold text-primary">
              {hasActiveRent ? 'Penyewa Aktif' : 'Calon Penyewa'}
            </p>
          </div>
        </div>

        {/* Menu Navigasi */}
        <nav className="space-y-1">
          {sidebarMenus.map((item) => {
            const Icon = item.icon;
            const isActive = activeMenu === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectMenu(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-primary-light text-primary'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </span>
                {item.badge && (
                  <span className="px-1.5 py-0.5 rounded-full bg-primary text-white text-[10px] font-bold">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Menu Bawah Sidebar */}
      <div className="pt-6 mt-6 border-t border-slate-100 space-y-1">
        <button
          type="button"
          onClick={() => onSelectMenu('obrolan')}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-colors cursor-pointer"
        >
          <HelpCircle className="w-4 h-4" />
          <span>Bantuan</span>
        </button>

        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  );
}