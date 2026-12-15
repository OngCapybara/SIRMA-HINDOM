import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Snowflake,
  Wifi,
  Bath,
  ShieldCheck,
  ArrowRight,
  Loader2,
  DoorOpen,
} from 'lucide-react';
import { auth } from '../config/firebase';
import { createRentBooking } from '../services/rentService';

const formatRupiah = (angka) =>
  new Intl.NumberFormat('id-ID').format(angka || 0);

export default function BookingModal({ room, onClose }) {
  const navigate = useNavigate();
  const [durationType, setDurationType] = useState('monthly'); // 'daily' | 'monthly' | 'yearly'
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!room) return null;

  const durationOptions = [
    {
      id: 'daily',
      title: 'Harian',
      subtitle: 'Fleksibel untuk kunjungan singkat',
      price: room.price?.daily || 150000,
      unit: '/hari',
      popular: false,
    },
    {
      id: 'monthly',
      title: 'Bulanan',
      subtitle: 'Pilihan hemat sewa kontrakan',
      price: room.price?.monthly || 1000000,
      unit: '/bulan',
      popular: true,
    },
    {
      id: 'yearly',
      title: 'Tahunan',
      subtitle: 'Diskon hemat 2 bulan sewa',
      price: room.price?.yearly || 10000000,
      unit: '/tahun',
      popular: false,
    },
  ];

  const selectedOption =
    durationOptions.find((opt) => opt.id === durationType) || durationOptions[1];

  const renderFacilityIcon = (facility) => {
    const lower = facility.toLowerCase();
    if (lower.includes('ac')) return <Snowflake className="w-3 h-3 text-primary" />;
    if (lower.includes('wifi')) return <Wifi className="w-3 h-3 text-primary" />;
    return <Bath className="w-3 h-3 text-primary" />;
  };

  const handleConfirmBooking = async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      onClose();
      navigate('/login');
      return;
    }

    try {
      setSubmitting(true);
      await createRentBooking({
        userId: currentUser.uid,
        userName: currentUser.displayName || currentUser.email.split('@')[0],
        userEmail: currentUser.email,
        room,
        durationType,
        totalPrice: selectedOption.price,
        notes,
      });

      onClose();
      navigate('/status-sewa');
    } catch {
      alert('Gagal memproses pesanan kamar. Pastikan koneksi internet stabil.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-100 my-auto animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
            Booking Kamar
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal booking"
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Kartu Ringkasan Kamar Terpilih */}
        <div className="mt-4 p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/70 flex items-center gap-4">
          <div className="w-20 h-16 rounded-xl bg-slate-200 overflow-hidden shrink-0">
            {room.image_url ? (
              <img
                src={room.image_url}
                alt={room.room_number}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400">
                <DoorOpen className="w-6 h-6" />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-extrabold text-slate-900 truncate">
                {room.room_number}
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold shrink-0">
                Tersedia
              </span>
            </div>

            <p className="text-[11px] text-slate-500 mt-0.5">
              {room.floor || 'Lantai 1'} • Tipe Standar Nyaman
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {(room.facilities || []).slice(0, 3).map((fac, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200/80 text-[10px] font-medium text-slate-600"
                >
                  {renderFacilityIcon(fac)}
                  <span>{fac}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Pilihan Durasi Sewa */}
        <div className="mt-5">
          <label className="block text-xs font-bold text-slate-800 mb-2.5">
            Pilih Durasi Sewa
          </label>

          <div className="space-y-2.5">
            {durationOptions.map((opt) => {
              const isSelected = durationType === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDurationType(opt.id)}
                  className={`w-full p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 cursor-pointer ${
                    isSelected
                      ? 'border-primary bg-blue-50/40 ring-2 ring-primary/15'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {/* Radio Circle */}
                    <span
                      className={`w-4 h-4 rounded-full flex items-center justify-center border ${
                        isSelected
                          ? 'border-primary bg-primary'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {isSelected && (
                        <span className="w-1.5 h-1.5 rounded-full bg-white" />
                      )}
                    </span>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">
                          {opt.title}
                        </span>
                        {opt.popular && (
                          <span className="px-2 py-0.5 rounded-md bg-primary text-white text-[9px] font-extrabold tracking-wide uppercase">
                            POPULER
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {opt.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`text-xs sm:text-sm font-extrabold ${
                        isSelected ? 'text-primary' : 'text-slate-900'
                      }`}
                    >
                      Rp {formatRupiah(opt.price)}
                    </span>
                    <span className="text-[10px] text-slate-400 ml-0.5">
                      {opt.unit}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Catatan (Opsional) */}
        <div className="mt-5">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-bold text-slate-800">
              Catatan (Opsional)
            </label>
            <span className="text-[10px] text-slate-400">
              Maks. 200 karakter ({notes.length}/200)
            </span>
          </div>
          <textarea
            rows={2}
            maxLength={200}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Tulis catatan tambahan... (contoh: perkiraan jam check-in, request kasur tambahan)"
            className="w-full p-3 text-xs text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary placeholder:text-slate-400 resize-none"
          />
        </div>

        {/* Banner Jaminan */}
        <div className="mt-4 p-3 rounded-xl bg-blue-50/70 border border-blue-100 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
          <p className="text-[11px] text-slate-600 leading-relaxed">
            Pesanan Anda dilindungi oleh jaminan ketersediaan langsung dari pengelola HINDOM Pesisir Barat.
          </p>
        </div>

        {/* Tombol Aksi Bawah */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
          >
            Batal
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={handleConfirmBooking}
            className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-60 text-white text-xs font-semibold shadow-sm shadow-blue-600/20 transition-all inline-flex items-center gap-1.5 cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Memproses...</span>
              </>
            ) : (
              <>
                <span>Booking Sekarang</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}