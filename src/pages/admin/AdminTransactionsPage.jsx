import { useEffect, useMemo, useState } from 'react';
import {
  Download,
  Search,
  Eye,
  Check,
  X,
  FileText,
  RefreshCw,
} from 'lucide-react';
import {
  subscribeAllPayments,
  subscribeAllRents,
  verifyPaymentTransaction,
} from '../../services/rentService';
import {
  formatRupiah,
  formatTanggalPendek,
  getDurationLabel,
} from '../../utils/formatters';
import TransactionKpiCards from '../../components/admin/TransactionKpiCards';
import PaymentProofPreviewModal from '../../components/admin/PaymentProofPreviewModal';

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState([]);
  const [rents, setRents] = useState([]);

  const [activeTab, setActiveTab] = useState('pending'); // 'pending' | 'verified' | 'all'
  const [search, setSearch] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');
  const [processingId, setProcessingId] = useState(null);
  const [previewPayment, setPreviewPayment] = useState(null);

  useEffect(() => {
    const unsubPay = subscribeAllPayments(setPayments);
    const unsubRents = subscribeAllRents(setRents);
    return () => {
      unsubPay();
      unsubRents();
    };
  }, []);

  const pendingCount = useMemo(
    () => payments.filter((p) => p.status === 'pending').length,
    [payments]
  );

  const filteredPayments = useMemo(() => {
    return payments
      .filter((p) => {
        if (activeTab === 'pending') return p.status === 'pending';
        if (activeTab === 'verified') return p.status === 'verified';
        return true;
      })
      .filter((p) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          p.id.toLowerCase().includes(q) ||
          p.userName?.toLowerCase().includes(q) ||
          p.room_number?.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const tA = a.created_at?.toMillis?.() || 0;
        const tB = b.created_at?.toMillis?.() || 0;
        return sortOrder === 'newest' ? tB - tA : tA - tB;
      });
  }, [payments, activeTab, search, sortOrder]);

  const handleDecision = async (payment, decision) => {
    const label =
      decision === 'verified'
        ? `Konfirmasi pembayaran sebesar Rp ${formatRupiah(payment.amount)} dari ${payment.userName}?`
        : `Tolak bukti pembayaran dari ${payment.userName}?`;

    if (!window.confirm(label)) return;

    setProcessingId(payment.id);
    try {
      await verifyPaymentTransaction({ payment, decision });
    } catch (err) {
      alert(`Gagal memproses transaksi: ${err.message}`);
    } finally {
      setProcessingId(null);
    }
  };

  const handleExportCsv = () => {
    const headers = ['ID Transaksi', 'Tanggal', 'Penyewa', 'Kamar', 'Paket', 'Nominal', 'Status'];
    const rows = filteredPayments.map((p) => [
      `TRK-${p.id.slice(0, 6).toUpperCase()}`,
      formatTanggalPendek(p.created_at),
      `"${p.userName || ''}"`,
      `"${p.room_number || ''}"`,
      getDurationLabel(p.durationType),
      p.amount || 0,
      p.status,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `laporan-transaksi-hindom-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusBadge = (status) => {
    if (status === 'verified') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Terkonfirmasi
        </span>
      );
    }
    if (status === 'rejected') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 border border-rose-200 text-[11px] font-bold">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
          Ditolak
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-bold">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
        Menunggu Verifikasi
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <nav className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
            <span>Panel Admin</span>
            <span>/</span>
            <span className="text-primary font-semibold">Manajemen Transaksi</span>
          </nav>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Manajemen Transaksi
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Kelola pembayaran sewa, verifikasi bukti transfer, dan pantau arus kas masuk real-time.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-primary text-primary text-xs font-semibold shadow-2xs transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          <span>Unduh Laporan (CSV)</span>
        </button>
      </div>

      {/* 3 Kartu KPI */}
      <TransactionKpiCards payments={payments} rents={rents} />

      {/* Kontainer Tabel Transaksi */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        {/* Bar Tab & Filter */}
        <div className="p-4 sm:px-6 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Tabs Status */}
          <div className="inline-flex items-center p-1 rounded-xl bg-slate-100/80 self-start">
            <button
              type="button"
              onClick={() => setActiveTab('pending')}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'pending'
                  ? 'bg-white text-primary shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>Menunggu Konfirmasi</span>
              {pendingCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-white text-[10px]">
                  {pendingCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('verified')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'verified'
                  ? 'bg-white text-primary shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Riwayat Terkonfirmasi
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-white text-primary shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Semua Transaksi
            </button>
          </div>

          {/* Search & Urutan */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari penyewa atau kamar..."
                className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-primary"
              />
            </div>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white cursor-pointer"
            >
              <option value="newest">Urutan: Terbaru</option>
              <option value="oldest">Urutan: Terlama</option>
            </select>

            <button
              type="button"
              onClick={() => setSearch('')}
              title="Reset Filter"
              className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-primary cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Tabel */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3.5 px-6 w-14">No</th>
                <th className="py-3.5 px-4">ID Transaksi &amp; Waktu</th>
                <th className="py-3.5 px-4">Penyewa</th>
                <th className="py-3.5 px-4">Unit Kamar</th>
                <th className="py-3.5 px-4">Nominal &amp; Periode</th>
                <th className="py-3.5 px-4">Bukti Transfer</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-6 text-right">Aksi Keputusan</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    Tidak ada data transaksi pada kategori ini.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((pay, idx) => {
                  const isPending = pay.status === 'pending';
                  const isBusy = processingId === pay.id;

                  return (
                    <tr key={pay.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-4 px-6 font-semibold text-slate-400">
                        {String(idx + 1).padStart(2, '0')}
                      </td>

                      <td className="py-4 px-4">
                        <p className="font-extrabold text-primary">
                          TRK-{pay.id.slice(0, 6).toUpperCase()}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {formatTanggalPendek(pay.created_at)}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          Metode: Transfer Bank
                        </p>
                      </td>

                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-primary-light text-primary font-bold text-xs flex items-center justify-center shrink-0 uppercase">
                            {pay.userName?.charAt(0) || 'P'}
                          </div>
                          <div>
                            <p className="font-extrabold text-slate-900">
                              {pay.userName || 'Penyewa'}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              ID: {pay.userId?.slice(0, 8)}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <p className="font-extrabold text-slate-900">
                          Kamar {pay.room_number}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Paket {getDurationLabel(pay.durationType)}
                        </p>
                      </td>

                      <td className="py-4 px-4">
                        <p className="font-extrabold text-slate-900">
                          Rp {formatRupiah(pay.amount)}
                        </p>
                        <p className="text-[11px] font-semibold text-emerald-600">
                          Sewa {getDurationLabel(pay.durationType)}
                        </p>
                      </td>

                      <td className="py-4 px-4">
                        <button
                          type="button"
                          onClick={() => setPreviewPayment(pay)}
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-amber-200 bg-amber-50/60 hover:bg-amber-100/70 text-primary font-semibold transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Lihat Struk</span>
                        </button>
                      </td>

                      <td className="py-4 px-4">{getStatusBadge(pay.status)}</td>

                      <td className="py-4 px-6 text-right">
                        {isPending ? (
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDecision(pay, 'verified')}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-2xs disabled:opacity-50 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Konfirmasi</span>
                            </button>

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDecision(pay, 'rejected')}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 font-semibold disabled:opacity-50 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Tolak</span>
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setPreviewPayment(pay)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-primary text-slate-600 hover:text-primary font-semibold bg-white cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Kuitansi</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Tabel */}
        <div className="px-6 py-3.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
          <span>
            Menampilkan {filteredPayments.length} dari {payments.length} transaksi
          </span>
        </div>
      </div>

      {/* Modal Pratinjau Struk */}
      <PaymentProofPreviewModal
        payment={previewPayment}
        onClose={() => setPreviewPayment(null)}
        onDecision={handleDecision}
        processingId={processingId}
      />
    </div>
  );
}