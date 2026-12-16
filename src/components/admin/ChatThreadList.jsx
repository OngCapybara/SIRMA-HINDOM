import { Search, CheckCheck } from 'lucide-react';
import { formatTanggalPendek } from '../../utils/formatters';

export default function ChatThreadList({
  threads,
  selectedChatId,
  onSelectChat,
  search,
  onSearchChange,
  filterTab,
  onFilterTabChange,
  onMarkAllRead,
}) {
  const unreadCount = threads.filter((t) => t.unreadByAdmin).length;

  return (
    <div className="w-full lg:w-[340px] xl:w-[370px] shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200/80 flex flex-col bg-white">
      {/* Header Panel Kiri */}
      <div className="p-4 border-b border-slate-100 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-extrabold text-slate-900">
              Pusat Obrolan
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-blue-50 text-primary text-[10px] font-bold">
              {threads.length} Chat
            </span>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
            >
              Tandai Semua Dibaca
            </button>
          )}
        </div>

        {/* Input Pencarian */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nama penyewa atau pesan..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-xs focus:outline-none focus:bg-white focus:border-primary"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {[
            { id: 'all', label: `Semua (${threads.length})` },
            { id: 'unread', label: `Belum Dibaca (${unreadCount})` },
            { id: 'active', label: 'Penyewa Aktif' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onFilterTabChange(tab.id)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                filterTab === tab.id
                  ? 'bg-primary text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Daftar Percakapan */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-100 max-h-[320px] lg:max-h-[calc(100vh-19rem)]">
        {threads.length === 0 ? (
          <div className="py-12 px-4 text-center text-xs text-slate-400">
            Belum ada percakapan masuk dari penyewa.
          </div>
        ) : (
          threads.map((chat) => {
            const isSelected = chat.id === selectedChatId;
            const displayName = chat.userName || chat.guestName || 'Calon Penyewa';

            return (
              <button
                key={chat.id}
                type="button"
                onClick={() => onSelectChat(chat)}
                className={`w-full text-left p-4 flex items-start gap-3 transition-colors cursor-pointer relative ${
                  isSelected
                    ? 'bg-blue-50/70 border-l-4 border-l-primary'
                    : 'hover:bg-slate-50'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-primary text-white font-bold text-xs flex items-center justify-center shrink-0 uppercase">
                  {displayName.charAt(0)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-extrabold text-slate-900 truncate">
                      {displayName}
                    </p>
                    <span
                      className={`text-[10px] shrink-0 ${
                        chat.unreadByAdmin
                          ? 'text-primary font-bold'
                          : 'text-slate-400'
                      }`}
                    >
                      {formatTanggalPendek(chat.updated_at || chat.lastMessageAt)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                        chat.isActiveTenant
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-blue-50 text-primary'
                      }`}
                    >
                      {chat.isActiveTenant ? 'Penyewa Aktif' : 'Calon Penyewa'}
                    </span>
                    {chat.room_number && (
                      <span className="text-[10px] text-slate-400 truncate">
                        • Kamar {chat.room_number}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 mt-1">
                    <p className="text-[11px] text-slate-500 truncate">
                      {chat.lastMessage || 'Memulai percakapan...'}
                    </p>
                    {chat.unreadByAdmin ? (
                      <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                    ) : (
                      <CheckCheck className="w-3.5 h-3.5 text-primary shrink-0" />
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}