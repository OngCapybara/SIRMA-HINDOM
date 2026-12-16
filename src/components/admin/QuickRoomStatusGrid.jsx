import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { formatRupiah } from '../../utils/formatters';

export default function QuickRoomStatusGrid({ rooms, rents }) {
  const getRoomQuickInfo = (room) => {
    if (room.status === 'occupied') {
      const activeRent = rents.find(
        (r) => r.roomId === room.id && r.status === 'active'
      );
      return {
        badge: 'Terisi',
        badgeStyle: 'bg-rose-50 text-rose-600',
        subtext: activeRent?.userName || 'Penyewa Aktif',
      };
    }

    const pendingRent = rents.find(
      (r) =>
        r.roomId === room.id &&
        (r.status === 'pending_payment' || r.status === 'waiting_verification')
    );
    if (pendingRent) {
      return {
        badge: 'Pending',
        badgeStyle: 'bg-amber-50 text-amber-600',
        subtext: pendingRent.userName || 'Calon Penyewa',
      };
    }

    return {
      badge: 'Tersedia',
      badgeStyle: 'bg-emerald-50 text-emerald-600',
      subtext: `Rp ${formatRupiah(room.price_monthly)}`,
    };
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">
            Status Cepat Kamar Kontrakan
          </h2>
          <p className="text-xs text-slate-400">
            Ringkasan status ketersediaan {rooms.length} unit kamar HINDOM Pesisir Barat
          </p>
        </div>
        <Link
          to="/admin/kamar"
          className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
        >
          <span>Kelola Semua Unit Kamar</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {rooms.map((room) => {
          const info = getRoomQuickInfo(room);
          return (
            <div
              key={room.id}
              className="p-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/50 text-center hover:border-primary/40 transition-colors"
            >
              <p className="text-sm font-extrabold text-slate-900">
                {room.room_number}
              </p>
              <span
                className={`inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${info.badgeStyle}`}
              >
                {info.badge}
              </span>
              <p className="text-[11px] text-slate-500 mt-1.5 truncate">
                {info.subtext}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}