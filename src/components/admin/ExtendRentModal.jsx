import { useState } from 'react';
import { X, CalendarPlus, Loader2, BedDouble } from 'lucide-react';
import { formatRupiah } from '../../utils/formatters';
import { extendRentContract } from '../../services/rentService';

export default function ExtendRentModal({ rent, room, onClose }) {
  const [durationType, setDurationType] = useState(rent?.durationType || 'monthly');
  const [submitting, setSubmitting] = useState(false);

  if (!rent) return null;

  const options = [
    {
      id: 'daily',
      label: 'Perpanjang Harian (+1 Hari)',
      price: room?.price?.daily || 100000,
    },
    {
      id: 'monthly',
      label: 'Perpanjang Bulanan (+1 Bulan)',
      price: room?.price?.monthly || 800000,
    },
    {
      id: 'yearly',
      label: 'Perpanjang Tahunan (+1 Tahun)',
      price: room?.price?.yearly || 8000000,
    },
  ];

  const selected = options.find((o) => o.id === durationType) || options[1];

  const handleConfirm = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const newDue = await extendRentContract({
        rent,
        extensionDurationType: selected.id,
        extensionPrice: selected.price,
      });
      alert(`Kontrak Kamar ${rent.room_number} berhasil diperpanjang hingga ${newDue}.`);
      onClose();
    } catch (err) {
      alert(`Gagal memperpanjang sewa: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-slate-200 max-w-md w-full shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-primary flex items-center justify-center">
              <CalendarPlus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Perpanjang Masa Sewa
              </h3>
              <p className="text-[11px] text-slate-400">
                Unit Kamar {rent.room_number} • {rent.userName}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleConfirm} className="p-6 space-y-4 text-xs">
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-600">
              <BedDouble className="w-4 h-4 text-primary" />
              <span>Jatuh Tempo Saat Ini:</span>
            </div>
            <span className="font-extrabold text-slate-900">
              {rent.due_date || '-'}
            </span>
          </div>

          <div className="space-y-2">
            <label className="block font-bold text-slate-700">
              Pilih Paket Perpanjangan
            </label>
            {options.map((opt) => {
              const active = opt.id === durationType;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDurationType(opt.id)}
                  className={`w-full p-3.5 rounded-2xl border flex items-center justify-between transition-colors cursor-pointer ${
                    active
                      ? 'border-primary bg-blue-50/50 text-primary'
                      : 'border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <span className="font-bold">{opt.label}</span>
                  <span className="font-extrabold">
                    Rp {formatRupiah(opt.price)}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="text-[11px] text-slate-400 leading-relaxed">
            Perpanjangan otomatis menambah masa aktif dari tanggal jatuh tempo terakhir dan tercatat langsung di Riwayat Terkonfirmasi.
          </p>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white font-semibold shadow-sm disabled:opacity-50 cursor-pointer"
            >
              {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Konfirmasi Perpanjangan</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}