import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Loader2,
  DoorOpen,
  ArrowRight,
  UserCheck,
} from 'lucide-react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import {
  subscribeUserRents,
  subscribeUserPayments,
} from '../services/rentService';
import { subscribeLiveChat } from '../services/chatService';
import {
  formatRupiah,
  formatTanggalPanjang,
  getDurationLabel,
} from '../utils/formatters';
import TenantSidebar from '../components/tenant/TenantSidebar';
import TenantOverviewTab from '../components/tenant/TenantOverviewTab';
import TenantChatTab from '../components/tenant/TenantChatTab';
import UploadProofModal from '../components/UploadProofModal';

export default function TenantDashboardPage() {
  const navigate = useNavigate();
  const [userProfile, setUserProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [rents, setRents] = useState([]);
  const [payments, setPayments] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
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
          photoURL: user.photoURL || '',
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
    const unsubChats = subscribeLiveChat(userProfile.uid, setChatMessages);
    return () => {
      unsubRents();
      unsubPayments();
      unsubChats();
    };
  }, [userProfile?.uid]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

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
            Masuk ke Dashboard Penyewa
          </h2>
          <p className="text-xs text-slate-500 mt-1.5 mb-5">
            Silakan login menggunakan akun penyewa Anda untuk mengakses dashboard.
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

  const activeRent = rents[0] || null;
  const firstName = userProfile.name.split(' ')[0];

  return (
    <div className="flex-1 bg-slate-50/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar Kiri */}
          <TenantSidebar
            userProfile={userProfile}
            hasActiveRent={Boolean(activeRent)}
            activeMenu={activeMenu}
            onSelectMenu={setActiveMenu}
            unreadChatCount={chatMessages.length}
            onLogout={handleLogout}
          />

          {/* Konten Utama Kanan */}
          <div className="flex-1 min-w-0 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                  Selamat Datang, {firstName}!
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pantau jadwal sewa, status pembayaran, dan hunian kamar Anda di Pesisir Barat.
                </p>
              </div>

              <div className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-slate-200/80 text-xs font-semibold text-primary shadow-2xs">
                <MapPin className="w-3.5 h-3.5" />
                <span>Krui, Pesisir Barat, Lampung</span>
              </div>
            </div>

            {activeMenu === 'dashboard' && (
              <TenantOverviewTab
                activeRent={activeRent}
                payments={payments}
                onUploadProof={setSelectedRentForUpload}
                onNavigateTab={setActiveMenu}
              />
            )}

            {activeMenu === 'kamar' && (
              <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-2xs space-y-4">
                <h2 className="text-base font-extrabold text-slate-900">
                  Kamar Saya &amp; Riwayat Pengajuan
                </h2>
                {rents.length === 0 ? (
                  <p className="text-xs text-slate-500">Belum ada unit kamar disewa.</p>
                ) : (
                  rents.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <h3 className="text-sm font-extrabold text-slate-900">
                          {item.room_number} ({item.floor})
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Paket {getDurationLabel(item.durationType)} • Rp{' '}
                          {formatRupiah(item.totalPrice)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedRentForUpload(item)}
                        className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold cursor-pointer"
                      >
                        Upload Bukti Bayar
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeMenu === 'transaksi' && (
              <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-2xs space-y-3">
                <h2 className="text-base font-extrabold text-slate-900 mb-2">
                  Semua Riwayat Transaksi ({payments.length})
                </h2>
                {payments.length === 0 ? (
                  <p className="text-xs text-slate-500">Belum ada transaksi tercatat.</p>
                ) : (
                  payments.map((pay) => (
                    <div
                      key={pay.id}
                      className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between"
                    >
                      <div>
                        <p className="text-xs font-bold text-slate-900">
                          Pembayaran {pay.room_number} ({getDurationLabel(pay.durationType)})
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {formatTanggalPanjang(pay.created_at)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-extrabold text-slate-900">
                          Rp {formatRupiah(pay.amount)}
                        </p>
                        <span className="text-[11px] font-bold text-primary">
                          {pay.status === 'verified'
                            ? 'Berhasil'
                            : pay.status === 'rejected'
                            ? 'Ditolak'
                            : 'Menunggu Verifikasi'}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeMenu === 'obrolan' && (
              <TenantChatTab userProfile={userProfile} messages={chatMessages} />
            )}

            {activeMenu === 'pengaturan' && (
              <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-2xs max-w-xl space-y-3 text-xs">
                <div className="flex items-center gap-2 mb-2">
                  <UserCheck className="w-4 h-4 text-primary" />
                  <h2 className="text-base font-extrabold text-slate-900">
                    Informasi Akun Penyewa
                  </h2>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <span className="text-slate-400 block text-[11px]">Nama Lengkap</span>
                  <strong className="text-slate-800">{userProfile.name}</strong>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <span className="text-slate-400 block text-[11px]">Email</span>
                  <strong className="text-slate-800">{userProfile.email}</strong>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <UploadProofModal
        rent={selectedRentForUpload}
        userProfile={userProfile}
        onClose={() => setSelectedRentForUpload(null)}
      />
    </div>
  );
}