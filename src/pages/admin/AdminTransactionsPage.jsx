import { useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import {
  subscribeAllPayments,
  subscribeAllRents,
  verifyPaymentTransaction,
} from '../../services/rentService';
import { subscribeRooms } from '../../services/roomService';
import {
  formatRupiah,
  formatTanggalPendek,
  getDurationLabel,
} from '../../utils/formatters';
import TransactionKpiCards from '../../components/admin/TransactionKpiCards';
import ActiveRentsMonitorSection from '../../components/admin/ActiveRentsMonitorSection';
import TransactionsTableSection from '../../components/admin/TransactionsTableSection';
import PaymentProofPreviewModal from '../../components/admin/PaymentProofPreviewModal';

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState([]);
  const [rents, setRents] = useState([]);
  const [rooms, setRooms] = useState([]);

  const [activeTab, setActiveTab] = useState('pending');
  const [search, setSearch] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');
  const [processingId, setProcessingId] = useState(null);
  const [previewPayment, setPreviewPayment] = useState(null);

  useEffect(() => {
    const unsubPay = subscribeAllPayments(setPayments);
    const unsubRents = subscribeAllRents(setRents);
    const unsubRooms = subscribeRooms(setRooms);
    return () => {
      unsubPay();
      unsubRents();
      unsubRooms();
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

      {/* Pantauan Masa Aktif & Jatuh Tempo Kamar */}
      <ActiveRentsMonitorSection rents={rents} rooms={rooms} />

      {/* Tabel Verifikasi & Riwayat Transaksi */}
      <TransactionsTableSection
        filteredPayments={filteredPayments}
        totalPaymentsCount={payments.length}
        pendingCount={pendingCount}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        search={search}
        onSearchChange={setSearch}
        sortOrder={sortOrder}
        onSortOrderChange={setSortOrder}
        processingId={processingId}
        onDecision={handleDecision}
        onPreview={setPreviewPayment}
      />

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