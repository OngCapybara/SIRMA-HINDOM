import { useMemo } from 'react';
import { Building2, CheckCircle2, DoorClosed, Wallet, TrendingUp } from 'lucide-react';
import { formatRupiah } from '../../utils/formatters';

export default function AdminKpiCards({ rooms, payments }) {
  const stats = useMemo(() => {
    const totalRooms = rooms.length;
    const occupiedRooms = rooms.filter((r) => r.status === 'occupied').length;
    const availableRooms = totalRooms - occupiedRooms;
    const occupancyRate =
      totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;

    const totalRevenue = payments
      .filter((p) => p.status === 'verified')
      .reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

    return {
      totalRooms,
      occupiedRooms,
      availableRooms,
      occupancyRate,
      totalRevenue,
    };
  }, [rooms, payments]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {/* Total Kamar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center justify-between shadow-2xs">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            TOTAL KAMAR
          </span>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">
            {stats.totalRooms}{' '}
            <span className="text-xs font-medium text-slate-400">Unit</span>
          </p>
          <p className="text-[11px] font-semibold text-primary mt-1.5">
            1 Gedung Kontrakan
          </p>
        </div>
        <div className="w-11 h-11 rounded-2xl bg-blue-50 text-primary flex items-center justify-center shrink-0">
          <Building2 className="w-5 h-5" />
        </div>
      </div>

      {/* Kamar Tersedia */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center justify-between shadow-2xs">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            KAMAR TERSEDIA
          </span>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">
            {stats.availableRooms}{' '}
            <span className="text-xs font-medium text-slate-400">Unit</span>
          </p>
          <span className="inline-block mt-1.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
            • Siap Dihuni
          </span>
        </div>
        <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-5 h-5" />
        </div>
      </div>

      {/* Kamar Terisi */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center justify-between shadow-2xs">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            KAMAR TERISI
          </span>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">
            {stats.occupiedRooms}{' '}
            <span className="text-xs font-medium text-slate-400">Unit</span>
          </p>
          <span className="inline-block mt-1.5 px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 text-[10px] font-bold">
            • {stats.occupancyRate}% Okupansi
          </span>
        </div>
        <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
          <DoorClosed className="w-5 h-5" />
        </div>
      </div>

      {/* Pendapatan Terverifikasi */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center justify-between shadow-2xs">
        <div className="min-w-0">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            PENDAPATAN TERVERIFIKASI
          </span>
          <p className="text-lg sm:text-xl font-extrabold text-primary mt-1 truncate">
            Rp {formatRupiah(stats.totalRevenue)}
          </p>
          <p className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 mt-1.5">
            <TrendingUp className="w-3 h-3" />
            <span>Kas Masuk Terkonfirmasi</span>
          </p>
        </div>
        <div className="w-11 h-11 rounded-2xl bg-blue-50 text-primary flex items-center justify-center shrink-0">
          <Wallet className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}