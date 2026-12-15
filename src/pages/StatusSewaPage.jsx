import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Upload,
  DoorOpen,
  Receipt,
  CheckCircle2,
  Clock,
  XCircle,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import {
  subscribeUserRents,
  subscribeUserPayments,
} from '../services/rentService';
import UploadProofModal from '../components/UploadProofModal';

const formatRupiah = (angka) =>
  new Intl.NumberFormat('id-ID').format(angka || 0);

const formatTanggal = (timestamp) => {
  if (!timestamp) return 'Baru saja';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

export default function StatusSewaPage() {
  const [userProfile, setUserProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [rents, setRents] = useState([]);
  const [payments, setPayments] = useState([]);
  const [selectedRentForUpload, setSelectedRentForUpload] = useState(null);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const snap = await getDoc(doc(db, 'Users', user.uid));
        setUserProfile({
          uid: user.uid,
          name: snap.exists()
            ? snap.data().name
            : user.displayName || user.email.split('@')[0],
          email: user.email,
        });
      } else {
        setUserProfile(null);
      }
      setAuthLoading(false);
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!userProfile?.uid) return;

    const unsubRents = subscribeUserRents(userProfile.uid, setRents);
    const unsubPayments = subscribeUserPayments(userProfile.uid, setPayments);

    return () => {
      unsubRents();
      unsubPayments();
    };
  }, [userProfile?.uid]);

  if (authLoading) {
    return (
      <div className="flex-1 flex items-center justify-center py-24">
        <Loader2 className="w-7 h-7 animate-spin text-primary" />
      </div>
    );
  }

  if (!userProfile) {
    return (
      <div className="flex-1 flex items-center justify-center py-20 px-4">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 max-w-md w-full text-center shadow-2xs">
          <div className="w-12 h-12 rounded-2xl bg-primary-light text-primary flex items-center justify-center mx-auto mb-3">
            <DoorOpen className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-extrabold text-slate-900">
            Masuk untuk Melihat Status Sewa
          </h2>
          <p className="text-xs text-slate-500 mt-1.5 mb-5">
            Silakan login menggunakan akun penyewa Anda untuk mengelola tagihan dan mengunggah bukti transfer.
          </p>
          <Link
            to="/login"
            className="inline-flex items-center justify-center gap-2 w-full py-2.5 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-xl"
          >
            <span>Masuk ke Akun</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const activeRent = rents[0] || null;

  const getRentStatusBadge = (status) => {
    switch (status) {
      case 'active':
        return {
          label: 'Aktif / Lunas',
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

  const durationLabel = (type) => {
    if (type === 'daily') return 'Harian';
    if (type === 'yearly') return 'Tahunan';
    return 'Bulanan';
  };

  return (
    <div className="flex-1 bg-slate-50/70 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {!activeRent ? (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center shadow-2xs">
            <div className="w-12 h-12 rounded-2xl bg-primary-light text-primary flex items-center justify-center mx-auto mb-3">
              <DoorOpen className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Belum Ada Pengajuan Sewa Kamar
            </h2>
            <p className="text-xs text-slate-500 mt-1 mb-5 max-w-md mx-auto">
              Anda belum memiliki kamar aktif maupun pesanan yang tertunda. Pilih unit kamar yang tersedia di katalog sekarang.
            </p>
            <Link
              to="/katalog"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-xl"
            >
              <span>Lihat Katalog Kamar</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <>
            {/* BANNER ATAS: JATUH TEMPO & TOMBOL UPLOAD BUKTI TRANSFER */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-primary-light text-primary flex items-center justify-center shrink-0">
                  <Calendar className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {activeRent.status === 'active'
                      ? 'TANGGAL JATUH TEMPO BERIKUTNYA'
                      : 'TANGGAL PENGAJUAN BOOKING'}
                  </span>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">
                    {activeRent.due_date || formatTanggal(activeRent.created_at)}
                  </h1>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRentForUpload(activeRent)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold shadow-sm shadow-blue-600/20 transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Bukti Transfer</span>
              </button>
            </div>

            {/* GRID BAWAH: KAMAR SAYA (KIRI) & RIWAYAT TRANSAKSI (KANAN) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* KARTU KIRI: KAMAR SAYA */}
              <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-base font-extrabold text-slate-900">
                      Kamar Saya
                    </h2>
                    <span
                      className={`px-3 py-1 rounded-full border text-[11px] font-bold ${
                        getRentStatusBadge(activeRent.status).style
                      }`}
                    >
                      {getRentStatusBadge(activeRent.status).label}
                    </span>
                  </div>

                  {/* Foto Kamar */}
                  <div className="h-48 rounded-2xl bg-slate-100 overflow-hidden mb-4">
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
                  </div>

                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-extrabold text-slate-900">
                        {activeRent.room_number}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {activeRent.floor} • Paket {durationLabel(activeRent.durationType)}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-base font-extrabold text-primary">
                        Rp {formatRupiah(activeRent.totalPrice)}
                      </span>
                      <span className="text-[11px] text-slate-400 block">
                        /{durationLabel(activeRent.durationType).toLowerCase()}
                      </span>
                    </div>
                  </div>
                </div>

                {activeRent.notes && (
                  <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500">
                    <strong className="text-slate-700">Catatan:</strong> {activeRent.notes}
                  </div>
                )}
              </div>

              {/* KARTU KANAN: RIWAYAT TRANSAKSI */}
              <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-extrabold text-slate-900">
                    Riwayat Transaksi
                  </h2>
                  <span className="text-xs text-slate-400">
                    {payments.length} Transaksi
                  </span>
                </div>

                {payments.length === 0 ? (
                  <div className="py-12 text-center border border-dashed border-slate-200 rounded-2xl">
                    <Receipt className="w-7 h-7 text-slate-400 mx-auto mb-2" />
                    <p className="text-xs font-semibold text-slate-700">
                      Belum ada bukti pembayaran diunggah
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Klik tombol &quot;Upload Bukti Transfer&quot; di atas untuk menyelesaikan pembayaran sewa Anda.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {payments.map((pay) => {
                      const isVerified = pay.status === 'verified';
                      const isRejected = pay.status === 'rejected';
                      return (
                        <div
                          key={pay.id}
                          className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                isVerified
                                  ? 'bg-emerald-50 text-emerald-600'
                                  : isRejected
                                  ? 'bg-rose-50 text-rose-600'
                                  : 'bg-amber-50 text-amber-600'
                              }`}
                            >
                              {isVerified ? (
                                <CheckCircle2 className="w-4 h-4" />
                              ) : isRejected ? (
                                <XCircle className="w-4 h-4" />
                              ) : (
                                <Clock className="w-4 h-4" />
                              )}
                            </div>

                            <div>
                              <p className="text-xs font-bold text-slate-900">
                                Sewa {pay.room_number} ({durationLabel(pay.durationType)})
                              </p>
                              <p className="text-[11px] text-slate-400 mt-0.5">
                                {formatTanggal(pay.created_at)}
                              </p>
                            </div>
                          </div>

                          <div className="text-right">
                            <p className="text-xs sm:text-sm font-extrabold text-slate-900">
                              Rp {formatRupiah(pay.amount)}
                            </p>
                            <span
                              className={`inline-block mt-0.5 text-[10px] font-bold ${
                                isVerified
                                  ? 'text-emerald-600'
                                  : isRejected
                                  ? 'text-rose-600'
                                  : 'text-amber-600'
                              }`}
                            >
                              {isVerified
                                ? 'Berhasil'
                                : isRejected
                                ? 'Ditolak'
                                : 'Menunggu Verifikasi'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Modal Upload Bukti Transfer */}
      <UploadProofModal
        rent={selectedRentForUpload}
        userProfile={userProfile}
        onClose={() => setSelectedRentForUpload(null)}
      />
    </div>
  );
}