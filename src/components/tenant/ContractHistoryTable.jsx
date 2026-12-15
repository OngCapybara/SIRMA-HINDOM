import { useMemo, useState } from 'react';
import {
  ClipboardList,
  BedDouble,
  Calendar,
  AlertCircle,
  History,
  ChevronLeft,
  ChevronRight,
  Trash2,
} from 'lucide-react';
import { formatTanggalPendek, getDurationLabel } from '../../utils/formatters';

export default function ContractHistoryTable({
  rents,
  onSelectRent,
  onCancelRent,
}) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [cancelingId, setCancelingId] = useState(null);

  const filteredRents = useMemo(() => {
    if (statusFilter === 'all') return rents;
    return rents.filter((r) => r.status === statusFilter);
  }, [rents, statusFilter]);

  const handleCancelClick = async (item) => {
    const confirmed = window.confirm(
      `Batalkan pengajuan sewa untuk kamar ${item.room_number}?`
    );
    if (!confirmed) return;

    setCancelingId(item.id);
    try {
      await onCancelRent(item.id);
    } finally {
      setCancelingId(null);
    }
  };

  const getStatusDisplay = (status) => {
    switch (status) {
      case 'active':
        return {
          label: 'Aktif',
          pill: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          dot: 'bg-emerald-500',
        };
      case 'waiting_verification':
        return {
          label: 'Verifikasi',
          pill: 'bg-amber-50 text-amber-700 border-amber-200',
          dot: 'bg-amber-500',
        };
      case 'rejected':
        return {
          label: 'Ditolak',
          pill: 'bg-rose-50 text-rose-700 border-rose-200',
          dot: 'bg-rose-500',
        };
      case 'completed':
        return {
          label: 'Berakhir',
          pill: 'bg-slate-100 text-slate-600 border-slate-200',
          dot: 'bg-slate-400',
        };
      default:
        return {
          label: 'Belum Bayar',
          pill: 'bg-blue-50 text-primary border-blue-200',
          dot: 'bg-primary',
        };
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      {/* Header Tabel */}
      <div className="p-5 sm:px-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <ClipboardList className="w-5 h-5 text-primary" />
          <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
            Daftar Inventaris &amp; Riwayat Kontrak
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Filter Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-blue-50/70 border border-blue-100 text-xs font-semibold text-primary focus:outline-none cursor-pointer"
          >
            <option value="all">Semua Kontrak</option>
            <option value="active">Aktif</option>
            <option value="pending_payment">Belum Bayar</option>
            <option value="waiting_verification">Menunggu Verifikasi</option>
            <option value="completed">Berakhir</option>
          </select>
        </div>
      </div>

      {/* Tabel Responsif */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <th className="py-3.5 px-6 w-16">No.</th>
              <th className="py-3.5 px-4">Kamar</th>
              <th className="py-3.5 px-4">Periode Sewa</th>
              <th className="py-3.5 px-4">Jatuh Tempo</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-6 text-right">Aksi</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-xs">
            {filteredRents.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-400">
                  Belum ada data kontrak sewa pada kategori ini.
                </td>
              </tr>
            ) : (
              filteredRents.map((item, idx) => {
                const st = getStatusDisplay(item.status);
                const needsPayment =
                  item.status === 'pending_payment' || item.status === 'rejected';

                return (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-4 px-6 font-semibold text-slate-400">
                      {String(idx + 1).padStart(2, '0')}
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-primary-light text-primary flex items-center justify-center shrink-0">
                          <BedDouble className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-extrabold text-slate-900">
                            {item.room_number}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {item.floor || 'Lantai 1'} • Paket{' '}
                            {getDurationLabel(item.durationType)}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4 font-semibold text-slate-700">
                      {item.start_date
                        ? `${item.start_date} - ${item.due_date}`
                        : `Mulai ${formatTanggalPendek(item.created_at)}`}
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 font-semibold ${
                          needsPayment ? 'text-primary' : 'text-slate-600'
                        }`}
                      >
                        {needsPayment ? (
                          <AlertCircle className="w-3.5 h-3.5 text-primary" />
                        ) : item.status === 'completed' ? (
                          <History className="w-3.5 h-3.5 text-slate-400" />
                        ) : (
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        )}
                        <span>
                          {item.due_date || formatTanggalPendek(item.created_at)}
                        </span>
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold ${st.pill}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                        <span>{st.label}</span>
                      </span>
                    </td>

                    <td className="py-4 px-6 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        {needsPayment && onCancelRent && (
                          <button
                            type="button"
                            disabled={cancelingId === item.id}
                            onClick={() => handleCancelClick(item)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-rose-600 text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>
                              {cancelingId === item.id ? 'Membatalkan...' : 'Batal'}
                            </span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => onSelectRent(item)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                            needsPayment
                              ? 'bg-primary hover:bg-primary-hover text-white shadow-2xs'
                              : 'border border-slate-200 hover:border-primary text-slate-700 hover:text-primary bg-white'
                          }`}
                        >
                          {needsPayment ? 'Bayar' : 'Lihat'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer Pagination Tabel */}
      <div className="px-6 py-3.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
        <span>
          Menampilkan {filteredRents.length} dari {rents.length} kontrak sewa
        </span>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled
            className="p-1.5 rounded-lg text-slate-300 cursor-not-allowed"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <span className="w-6 h-6 rounded-lg bg-primary text-white font-bold flex items-center justify-center text-[11px]">
            1
          </span>
          <button
            type="button"
            disabled
            className="p-1.5 rounded-lg text-slate-300 cursor-not-allowed"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}