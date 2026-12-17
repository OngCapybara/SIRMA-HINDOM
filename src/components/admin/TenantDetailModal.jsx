import { useEffect, useState } from 'react';
import {
  X,
  User,
  Mail,
  Phone,
  DoorOpen,
  Calendar,
  Loader2,
  Copy,
  Check,
  MessageCircle,
  AlertCircle,
} from 'lucide-react';
  import Swal from 'sweetalert2';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { getDurationLabel } from '../../utils/formatters';

const formatWaLink = (number, roomNumber) => {
  const cleaned = (number || '').replace(/\D/g, '');
  if (!cleaned) return '';
  const normalized = cleaned.startsWith('0')
    ? `62${cleaned.slice(1)}`
    : cleaned;
  const text = encodeURIComponent(
    `Halo, saya pengelola HINDOM ingin menghubungi terkait sewa ${roomNumber}.`
  );
  return `https://wa.me/${normalized}?text=${text}`;
};

export default function TenantDetailModal({ rent, onClose }) {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!rent?.userId) return;

    const fetchUser = async () => {
      try {
        setLoading(true);
        setErrorMsg('');
        const snap = await getDoc(doc(db, 'Users', rent.userId));
        if (snap.exists()) {
          setUserData(snap.data());
        } else {
          setUserData(null);
          setErrorMsg('Profil lengkap pengguna tidak ditemukan di database.');
        }
      } catch {
        setErrorMsg('Gagal mengambil data lengkap penyewa.');
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [rent?.userId]);

  if (!rent) return null;

  // Sesuaikan nama field dengan struktur koleksi Users kamu (mis. phone / phoneNumber / noHp)
  const phoneNumber =
    userData?.phone_number ||
    userData?.phone ||
    userData?.phoneNumber ||
    userData?.noHp ||
    '';

  const handleCopyPhone = () => {
    if (!phoneNumber) return;
    navigator.clipboard.writeText(phoneNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: 'Nomor telepon disalin',
      showConfirmButton: false,
      timer: 1500,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-primary flex items-center justify-center">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Detail Penyewa
              </h2>
              <p className="text-[11px] text-slate-400">
                Informasi kontak &amp; kontrak aktif
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        {loading ? (
          <div className="py-10 flex flex-col items-center justify-center gap-2 text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
            <span className="text-xs">Mengambil data penyewa...</span>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Nama & Email */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-2.5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Nama Lengkap
                </p>
                <p className="text-sm font-extrabold text-slate-900 mt-0.5">
                  {userData?.name || rent.userName || '-'}
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">
                  {userData?.email || rent.userEmail || '-'}
                </span>
              </div>

              {/* Nomor Telepon */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70">
                <div className="flex items-center gap-2 min-w-0">
                  <Phone className="w-3.5 h-3.5 text-primary shrink-0" />
                  <span className="text-xs font-bold text-slate-800 truncate">
                    {phoneNumber || 'Belum diisi'}
                  </span>
                </div>

                {phoneNumber && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleCopyPhone}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-primary text-[11px] font-semibold text-slate-600 hover:text-primary cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span className="text-emerald-600">Disalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Salin</span>
                        </>
                      )}
                    </button>

                    <a
                      href={formatWaLink(phoneNumber, rent.room_number)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-[11px] font-semibold text-emerald-700"
                    >
                      <MessageCircle className="w-3 h-3" />
                      <span>WA</span>
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Ringkasan Kontrak Aktif */}
            <div className="p-3.5 rounded-2xl bg-blue-50/60 border border-blue-100 grid grid-cols-2 gap-3">
              <div className="flex items-start gap-2">
                <DoorOpen className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10px] font-bold uppercase text-slate-400">
                    Unit Kamar
                  </p>
                  <p className="text-xs font-extrabold text-slate-900">
                    {rent.room_number}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    {getDurationLabel(rent.durationType)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <Calendar className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10px] font-bold uppercase text-slate-400">
                    Jatuh Tempo
                  </p>
                  <p className="text-xs font-extrabold text-slate-900">
                    {rent.due_date || '-'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}