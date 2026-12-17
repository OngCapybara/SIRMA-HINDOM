import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  Download,
  Receipt,
  Info,
  Headphones,
  Loader2,
  DoorOpen,
  ArrowRight,
  MessageCircle,
} from 'lucide-react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import {
  subscribeUserRents,
  subscribeUserPayments,
  cancelRentBooking,
} from '../services/rentService';
import { subscribeGeneralSettings } from '../services/settingsService';
import StatusSummaryCards from '../components/tenant/StatusSummaryCards';
import ContractHistoryTable from '../components/tenant/ContractHistoryTable';
import UploadProofModal from '../components/UploadProofModal';

const formatWaLink = (number) => {
  const cleaned = (number || '').replace(/\D/g, '');
  const normalized = cleaned.startsWith('0')
    ? `62${cleaned.slice(1)}`
    : cleaned;
  const text = encodeURIComponent(
    'Halo Ibu Tuti, saya ingin mengonfirmasi perpanjangan kontrak sewa kamar di HINDOM.'
  );
  return `https://wa.me/${normalized}?text=${text}`;
};

export default function StatusSewaPage() {
  const { openChat } = useOutletContext() || {};

  const [userProfile, setUserProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [rents, setRents] = useState([]);
  const [payments, setPayments] = useState([]);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [whatsappNumber, setWhatsappNumber] = useState('085768457271');
  const [selectedRent, setSelectedRent] = useState(null);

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
    const unsubSettings = subscribeGeneralSettings((settings) => {
      setPaymentMethods(settings?.paymentMethods || []);
      if (settings?.whatsappNumber) {
        setWhatsappNumber(settings.whatsappNumber);
      }
    });
    return () => unsubSettings();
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
            Silakan login menggunakan akun penyewa Anda untuk memantau kontrak sewa dan mengunggah bukti transfer.
          </p>
          <Link
            to="/login"
            className="inline-flex items-center justify-center gap-2 w-full py-2.5 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-xl"
          >
            <span>Masuk Sekarang</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-slate-50/70 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Breadcrumb & Header Halaman */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <nav className="flex items-center gap-1.5 text-xs text-slate-400 mb-1.5">
              <span>Portal Penyewa</span>
              <span>›</span>
              <span className="text-primary font-semibold">Status Sewa</span>
            </nav>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Status Sewa
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Pantau status pembayaran, riwayat transaksi, dan masa aktif sewa Anda.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-xs font-semibold text-slate-700 shadow-2xs transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-slate-500" />
              <span>Unduh Bukti Sewa</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (rents[0]) setSelectedRent(rents[0]);
              }}
              disabled={!rents.length}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-50 text-white text-xs font-semibold shadow-sm shadow-blue-600/20 transition-colors cursor-pointer"
            >
              <Receipt className="w-4 h-4" />
              <span>Upload Bukti Bayar ({payments.length})</span>
            </button>
          </div>
        </div>

        {/* 3 Kartu Ringkasan Atas */}
        <StatusSummaryCards rents={rents} paymentMethods={paymentMethods} />

        {/* Tabel Daftar Inventaris & Riwayat Kontrak */}
        <ContractHistoryTable
          rents={rents}
          onSelectRent={(rentItem) => setSelectedRent(rentItem)}
          onCancelRent={cancelRentBooking}
        />

        {/* Banner Bawah: Perpanjangan Kontrak Sewa */}
        <div className="rounded-2xl bg-blue-50/80 border border-blue-100 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
              <Info className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Ingin Perpanjang Kontrak Sewa?
              </h3>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                Konfirmasikan perpanjangan sewa Anda sekurang-kurangnya 7 hari sebelum tanggal jatuh tempo agar unit tidak dialihkan ke antrean umum.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={openChat}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold shadow-sm shadow-blue-600/20 transition-colors cursor-pointer"
            >
              <Headphones className="w-4 h-4" />
              <span>Hubungi Pengelola Ibu Tuti</span>
            </button>

            <a
              href={formatWaLink(whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 text-xs font-semibold text-emerald-700 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Via WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      {/* Modal Upload Bukti Transfer */}
      <UploadProofModal
        rent={selectedRent}
        userProfile={userProfile}
        onClose={() => setSelectedRent(null)}
      />
    </div>
  );
}