import { Link } from 'react-router-dom';
import { Receipt, Home, ArrowRight } from 'lucide-react';
import { formatRupiah, formatTanggalPendek } from '../../utils/formatters';

export default function RecentNotificationsCard({ payments, rents }) {
  return (
    <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-extrabold text-slate-900">
              Notifikasi Terbaru
            </h2>
            <span className="w-2 h-2 rounded-full bg-primary" />
          </div>
          <Link
            to="/admin/transaksi"
            className="text-[11px] font-semibold text-primary hover:underline"
          >
            Lihat Semua
          </Link>
        </div>

        <div className="space-y-4">
          {payments.slice(0, 2).map((pay) => (
            <div key={pay.id} className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                <Receipt className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-extrabold text-slate-900">
                    Bukti Pembayaran {pay.status === 'pending' ? 'Baru' : 'Masuk'}
                  </p>
                  <span className="text-[10px] text-slate-400">
                    {formatTanggalPendek(pay.created_at)}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Dari <strong className="text-slate-700">{pay.userName}</strong> •{' '}
                  {pay.room_number}
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                    Rp {formatRupiah(pay.amount)}
                  </span>
                  <Link
                    to="/admin/transaksi"
                    className="text-[11px] font-bold text-primary hover:underline inline-flex items-center gap-0.5"
                  >
                    <span>Verifikasi Sekarang</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          ))}

          {rents.slice(0, 2).map((rent) => (
            <div key={rent.id} className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-blue-50 text-primary flex items-center justify-center shrink-0 mt-0.5">
                <Home className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-extrabold text-slate-900">
                    Pemesanan Kamar Baru
                  </p>
                  <span className="text-[10px] text-slate-400">
                    {formatTanggalPendek(rent.created_at)}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {rent.room_number} dipesan oleh{' '}
                  <strong className="text-slate-700">{rent.userName}</strong>
                </p>
              </div>
            </div>
          ))}

          {payments.length === 0 && rents.length === 0 && (
            <p className="text-xs text-slate-400 py-8 text-center">
              Belum ada aktivitas transaksi maupun booking terbaru.
            </p>
          )}
        </div>
      </div>

      <Link
        to="/admin/transaksi"
        className="mt-5 pt-3 border-t border-slate-100 text-center text-xs font-bold text-primary hover:underline flex items-center justify-center gap-1"
      >
        <span>Lihat Seluruh Aktivitas &amp; Riwayat</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}