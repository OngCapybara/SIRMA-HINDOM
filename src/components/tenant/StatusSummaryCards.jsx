import { Building2, Calendar, Wallet, CheckCircle2, Clock, ShieldCheck } from 'lucide-react';
import { formatTanggalPendek } from '../../utils/formatters';

export default function StatusSummaryCards({ rents = [], paymentMethods = [] }) {
  const activeRents = rents.filter((r) => r.status === 'active');
  const nearestRent = activeRents[0] || rents[0] || null;

  const paymentMethodLabel =
  paymentMethods.length > 0
    ? paymentMethods.map((m) => m.provider).join(' / ')
    : 'Transfer Bank';

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {/* Kartu 1: Unit Aktif */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center justify-between shadow-2xs">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            UNIT AKTIF
          </span>
          <h3 className="text-xl font-extrabold text-slate-900 mt-1">
            {activeRents.length > 0
              ? `${activeRents.length} Kamar Terdaftar`
              : `${rents.length} Pengajuan Sewa`}
          </h3>
          <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 mt-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Terverifikasi Resmi</span>
          </p>
        </div>

        <div className="w-12 h-12 rounded-2xl bg-primary-light text-primary flex items-center justify-center shrink-0">
          <Building2 className="w-6 h-6" />
        </div>
      </div>

      {/* Kartu 2: Jatuh Tempo Terdekat */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center justify-between shadow-2xs">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            JATUH TEMPO TERDEKAT
          </span>
          <h3 className="text-xl font-extrabold text-primary mt-1">
            {nearestRent
              ? nearestRent.due_date || formatTanggalPendek(nearestRent.created_at)
              : '-'}
          </h3>
          <p className="inline-flex items-center gap-1 text-[11px] text-slate-500 mt-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>
              {nearestRent
                ? `Unit ${nearestRent.room_number}`
                : 'Belum ada jadwal sewa'}
            </span>
          </p>
        </div>

        <div className="w-12 h-12 rounded-2xl bg-blue-50 text-primary flex items-center justify-center shrink-0">
          <Calendar className="w-6 h-6" />
        </div>
      </div>

      {/* Kartu 3: Metode Pembayaran */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center justify-between shadow-2xs">
        <div className="min-w-0 pr-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            METODE PEMBAYARAN
          </span>
          <h3 className="text-xl font-extrabold text-slate-900 mt-1 truncate">
            {paymentMethodLabel}
          </h3>
          <p className="inline-flex items-center gap-1 text-[11px] text-slate-500 mt-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>Verifikasi Pengelola 1x24 Jam</span>
          </p>
        </div>

        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
          <Wallet className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
}