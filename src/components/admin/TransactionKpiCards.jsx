import { useMemo } from 'react';
import { ClipboardCheck, CheckCircle2, Clock } from 'lucide-react';
import { formatRupiah } from '../../utils/formatters';

export default function TransactionKpiCards({ payments, rents }) {
  const summary = useMemo(() => {
    const pendingList = payments.filter((p) => p.status === 'pending');
    const pendingAmount = pendingList.reduce(
      (sum, p) => sum + (Number(p.amount) || 0),
      0
    );

    const verifiedList = payments.filter((p) => p.status === 'verified');
    const verifiedAmount = verifiedList.reduce(
      (sum, p) => sum + (Number(p.amount) || 0),
      0
    );

    const activeRents = rents.filter((r) => r.status === 'active');

    return {
      pendingCount: pendingList.length,
      pendingAmount,
      verifiedCount: verifiedList.length,
      verifiedAmount,
      activeCount: activeRents.length,
      activeRoomsLabel: activeRents
        .slice(0, 3)
        .map((r) => r.room_number)
        .join(', '),
    };
  }, [payments, rents]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Kartu 1: Segera Verifikasi */}
      <div className="rounded-2xl border border-amber-200/80 bg-amber-50/40 p-5 flex items-center justify-between shadow-2xs">
        <div>
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
            Segera Verifikasi
          </span>
          <p className="text-xl font-extrabold text-slate-900 mt-2">
            {summary.pendingCount}{' '}
            <span className="text-xs font-semibold text-slate-500">
              Transaksi (Rp {formatRupiah(summary.pendingAmount)})
            </span>
          </p>
          <p className="text-[11px] font-medium text-amber-700 mt-1">
            Bukti transfer masuk membutuhkan konfirmasi Anda
          </p>
        </div>
        <div className="w-11 h-11 rounded-2xl bg-amber-100/80 text-amber-700 flex items-center justify-center shrink-0">
          <ClipboardCheck className="w-5 h-5" />
        </div>
      </div>

      {/* Kartu 2: Terkonfirmasi */}
      <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-5 flex items-center justify-between shadow-2xs">
        <div>
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
            Kas Terverifikasi
          </span>
          <p className="text-xl font-extrabold text-emerald-700 mt-2">
            Rp {formatRupiah(summary.verifiedAmount)}
          </p>
          <p className="text-[11px] font-medium text-emerald-700 mt-1">
            {summary.verifiedCount} Pembayaran sewa berhasil diverifikasi
          </p>
        </div>
        <div className="w-11 h-11 rounded-2xl bg-emerald-100/80 text-emerald-700 flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-5 h-5" />
        </div>
      </div>

      {/* Kartu 3: Unit Sewa Aktif */}
      <div className="rounded-2xl border border-blue-200/80 bg-blue-50/40 p-5 flex items-center justify-between shadow-2xs">
        <div>
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-blue-100 text-primary text-[10px] font-bold">
            Kontrak Sewa Aktif
          </span>
          <p className="text-xl font-extrabold text-slate-900 mt-2">
            {summary.activeCount} Kamar{' '}
            <span className="text-xs font-semibold text-slate-500">aktif dihuni</span>
          </p>
          <p className="text-[11px] text-slate-500 mt-1 truncate max-w-[220px]">
            {summary.activeRoomsLabel
              ? `Unit: ${summary.activeRoomsLabel}`
              : 'Belum ada kontrak sewa aktif'}
          </p>
        </div>
        <div className="w-11 h-11 rounded-2xl bg-blue-100/80 text-primary flex items-center justify-center shrink-0">
          <Clock className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}