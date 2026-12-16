import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Upload,
  DoorOpen,
  ArrowRight,
  BedDouble,
  ChevronRight,
  Receipt,
  CheckCircle2,
  XCircle,
  Clock,
  Info,
  CreditCard,
  Wallet,
  Copy,
  Check,
} from 'lucide-react';
import {
  formatRupiah,
  formatTanggalPendek,
  formatTanggalPanjang,
  getDurationLabel,
} from '../../utils/formatters';
import { FacilityIcon } from '../../utils/facilityIcon';
import { subscribeGeneralSettings } from '../../services/settingsService';

export default function TenantOverviewTab({
  activeRent,
  payments,
  onUploadProof,
  onNavigateTab,
}) {
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    const unsub = subscribeGeneralSettings((settings) => {
      setPaymentMethods(settings?.paymentMethods || []);
    });
    return () => unsub();
  }, []);

  const handleCopyAccount = (item) => {
    navigator.clipboard.writeText(item.accountNumber);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (!activeRent) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center shadow-2xs">
        <div className="w-12 h-12 rounded-2xl bg-primary-light text-primary flex items-center justify-center mx-auto mb-3">
          <DoorOpen className="w-6 h-6" />
        </div>
        <h2 className="text-base font-extrabold text-slate-900">
          Belum Ada Kamar Disewa
        </h2>
        <p className="text-xs text-slate-500 mt-1 mb-5 max-w-md mx-auto">
          Anda belum memiliki unit kamar aktif maupun pengajuan booking. Jelajahi unit yang tersedia sekarang.
        </p>
        <Link
          to="/katalog"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-xl"
        >
          <span>Lihat Katalog Kamar</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const getBadge = (status) => {
    switch (status) {
      case 'active':
        return {
          label: 'Aktif Disewa',
          style: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        };
      case 'waiting_verification':
        return {
          label: 'Menunggu Verifikasi',
          style: 'bg-amber-50 text-amber-700 border-amber-200',
        };
      case 'rejected':
        return {
          label: 'Bukti Ditolak',
          style: 'bg-rose-50 text-rose-700 border-rose-200',
        };
      default:
        return {
          label: 'Menunggu Pembayaran',
          style: 'bg-blue-50 text-primary border-blue-200',
        };
    }
  };

  const badge = getBadge(activeRent.status);
  const facilities = activeRent.facilities || [];

  return (
    <div className="space-y-6">
      {/* BANNER BIRU MUDA: TANGGAL JATUH TEMPO & UPLOAD BUKTI */}
      <div className="rounded-3xl bg-gradient-to-r from-blue-50 via-blue-50/70 to-indigo-50/70 border border-blue-100 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center shadow-sm shadow-blue-600/25 shrink-0">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-primary">
              {activeRent.status === 'active'
                ? 'Tanggal Jatuh Tempo Berikutnya'
                : 'Tanggal Pengajuan Booking'}
            </span>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {activeRent.status === 'active'
                ? 'Tagihan sewa kamar Anda akan jatuh tempo pada:'
                : 'Silakan selesaikan pembayaran untuk pengajuan tanggal:'}
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">
              {activeRent.due_date || formatTanggalPanjang(activeRent.created_at)}
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onUploadProof(activeRent)}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold shadow-sm shadow-blue-600/25 transition-colors shrink-0 cursor-pointer"
        >
          <Upload className="w-4 h-4" />
          <span>Upload Bukti Transfer</span>
        </button>
      </div>

      {/* GRID DUA KOLOM: KAMAR SAYA & RIWAYAT TRANSAKSI */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* KIRI: KAMAR SAYA */}
        <div className="xl:col-span-5 bg-white rounded-3xl border border-slate-200/80 p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <BedDouble className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-extrabold text-slate-900">
                  Kamar Saya
                </h3>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full border text-[10px] font-bold ${badge.style}`}
              >
                {badge.label}
              </span>
            </div>

            <div className="relative h-44 rounded-2xl bg-slate-100 overflow-hidden mb-4">
              {activeRent.room_image ? (
                <img
                  src={activeRent.room_image}
                  alt={activeRent.room_number}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400">
                  <DoorOpen className="w-8 h-8 opacity-50" />
                </div>
              )}
              <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-white/95 text-emerald-700 text-[10px] font-bold shadow-2xs">
                • Unit Terverifikasi
              </span>
            </div>

            <h4 className="text-lg font-extrabold text-slate-900">
              {activeRent.room_number}
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {activeRent.floor} • Paket {getDurationLabel(activeRent.durationType)}
            </p>

            {/* Fasilitas Dinamis Kamar */}
            {facilities.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {facilities.map((fac, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/70 text-[10px] font-medium text-slate-600"
                  >
                    <FacilityIcon facility={fac} className="w-3 h-3 text-primary" />
                    <span>{fac}</span>
                  </span>
                ))}
              </div>
            )}

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-baseline gap-1">
              <span className="text-lg font-extrabold text-primary">
                Rp {formatRupiah(activeRent.totalPrice)}
              </span>
              <span className="text-[11px] text-slate-400">
                /{getDurationLabel(activeRent.durationType).toLowerCase()}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('kamar')}
            className="mt-4 w-full py-2.5 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
          >
            <span>Lihat Detail</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* KANAN: TUJUAN TRANSFER + RIWAYAT TRANSAKSI */}
        <div className="xl:col-span-7 bg-white rounded-3xl border border-slate-200/80 p-5 shadow-2xs flex flex-col justify-between space-y-5">
          {/* Pilihan Tujuan Transfer dari Pengaturan Admin */}
          {paymentMethods.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-primary" />
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Tujuan Transfer Pembayaran
                  </h3>
                </div>
                <span className="text-[11px] text-slate-400">
                  Pilih salah satu rekening / e-wallet
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {paymentMethods.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-2xl bg-slate-50/90 border border-slate-200/80 flex items-center justify-between gap-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                          item.type === 'ewallet'
                            ? 'bg-purple-50 text-purple-600'
                            : 'bg-blue-50 text-primary'
                        }`}
                      >
                        {item.type === 'ewallet' ? (
                          <Wallet className="w-4 h-4" />
                        ) : (
                          <CreditCard className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-extrabold text-slate-900 truncate">
                            {item.provider}
                          </p>
                          <span className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-500 text-[9px] font-bold uppercase">
                            {item.type === 'ewallet' ? 'E-Wallet' : 'Bank'}
                          </span>
                        </div>
                        <p className="text-[11px] font-bold text-primary truncate">
                          {item.accountNumber}
                        </p>
                        <p className="text-[10px] text-slate-400 truncate">
                          a.n. {item.accountHolder}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopyAccount(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-primary text-[11px] font-semibold text-slate-600 hover:text-primary shrink-0 cursor-pointer"
                      title="Salin Nomor"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span className="text-emerald-600">Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Salin</span>
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Riwayat Transaksi */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-extrabold text-slate-900">
                  Riwayat Transaksi
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('transaksi')}
                className="text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                Semua Riwayat
              </button>
            </div>

            {payments.length === 0 ? (
              <div className="py-10 text-center border border-dashed border-slate-200 rounded-2xl">
                <p className="text-xs font-semibold text-slate-700">
                  Belum ada riwayat transaksi
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Klik tombol &quot;Upload Bukti Transfer&quot; untuk mengirim bukti pembayaran.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {payments.slice(0, 4).map((pay) => {
                  const isVerified = pay.status === 'verified';
                  const isRejected = pay.status === 'rejected';
                  return (
                    <div
                      key={pay.id}
                      className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-100 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-white border border-slate-200/70 flex items-center justify-center shrink-0">
                          {isVerified ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          ) : isRejected ? (
                            <XCircle className="w-4 h-4 text-rose-600" />
                          ) : (
                            <Clock className="w-4 h-4 text-amber-500" />
                          )}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900">
                            Pembayaran Sewa {pay.room_number}
                          </p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {formatTanggalPendek(pay.created_at)} •{' '}
                            {pay.paymentMethod || 'Transfer Bank'}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-xs font-extrabold text-slate-900">
                          Rp {formatRupiah(pay.amount)}
                        </p>
                        <span
                          className={`inline-block mt-1 px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            isVerified
                              ? 'bg-emerald-50 text-emerald-700'
                              : isRejected
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {isVerified
                            ? 'Berhasil'
                            : isRejected
                            ? 'Ditolak'
                            : 'Verifikasi'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Kuitansi resmi digital diterbitkan otomatis oleh sistem HINDOM setelah verifikasi admin pengelola.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}