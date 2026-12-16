import { useState } from 'react';
import {
  X,
  CloudUpload,
  ShieldCheck,
  Loader2,
  AlertCircle,
  Trash2,
} from 'lucide-react';
import { compressImageToBase64 } from '../services/roomService';
import { submitPaymentProof } from '../services/rentService';
import PaymentMethodSelector from './PaymentMethodSelector';

const formatRupiah = (angka) =>
  new Intl.NumberFormat('id-ID').format(angka || 0);

export default function UploadProofModal({ rent, userProfile, onClose }) {
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [previewBase64, setPreviewBase64] = useState('');
  const [fileName, setFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!rent) return null;

  const processFile = async (file) => {
    setErrorMsg('');
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
      setErrorMsg('Format file harus berupa JPG atau PNG.');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setErrorMsg('Ukuran gambar maksimal 2MB.');
      return;
    }

    try {
      const compressed = await compressImageToBase64(file, 900, 0.78);
      setPreviewBase64(compressed);
      setFileName(file.name);
    } catch {
      setErrorMsg('Gagal memproses gambar. Silakan pilih file lain.');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    processFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    processFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!previewBase64) {
      setErrorMsg('Silakan pilih gambar bukti transfer terlebih dahulu.');
      return;
    }

    try {
      setSubmitting(true);
      await submitPaymentProof({
        rent,
        userId: userProfile.uid,
        userName: userProfile.name,
        proofBase64: previewBase64,
        paymentMethod: selectedMethod
          ? `${selectedMethod.provider} (${selectedMethod.accountNumber})`
          : 'Transfer Bank',
      });
      onClose();
    } catch {
      setErrorMsg('Gagal mengirim bukti transfer. Periksa koneksi Anda.');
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
        className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-100 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="flex items-center justify-between pb-3">
          <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
            Upload Bukti Transfer
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-500 leading-relaxed">
          Silakan transfer untuk unit{' '}
          <strong className="text-slate-700">{rent.room_number}</strong> sebesar{' '}
          <strong className="text-primary">Rp {formatRupiah(rent.totalPrice)}</strong>{' '}
          ke salah satu rekening/e-wallet berikut, lalu unggah bukti bayarnya.
        </p>

        {/* Alert Error */}
        {errorMsg && (
          <div className="mt-3 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Daftar Pilihan Rekening & E-Wallet dari Pengaturan Admin */}
          <PaymentMethodSelector
            selectedMethod={selectedMethod}
            onSelect={setSelectedMethod}
          />

          {/* Dropzone Area */}
          {!previewBase64 ? (
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-colors ${
                isDragging
                  ? 'border-primary bg-blue-50/70'
                  : 'border-blue-200 bg-slate-50/70 hover:bg-blue-50/40 hover:border-primary/60'
              }`}
            >
              <div className="w-10 h-10 rounded-full bg-white text-primary shadow-xs flex items-center justify-center mb-2.5">
                <CloudUpload className="w-5 h-5" />
              </div>
              <p className="text-xs text-slate-700">
                <strong className="font-bold text-slate-900">
                  Klik untuk mengunggah gambar
                </strong>{' '}
                atau drag &amp; drop
              </p>
              <span className="text-[11px] text-slate-400 mt-1">
                Format: JPG, PNG | Maks. 2MB
              </span>

              <input
                type="file"
                accept="image/jpeg,image/png"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          ) : (
            <div className="relative rounded-2xl border border-slate-200 overflow-hidden bg-slate-50">
              <img
                src={previewBase64}
                alt="Preview Bukti Transfer"
                className="w-full max-h-52 object-contain bg-slate-100"
              />
              <div className="p-3 bg-white border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-600 truncate">
                  {fileName}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPreviewBase64('');
                    setFileName('');
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 hover:underline shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Ganti</span>
                </button>
              </div>
            </div>
          )}

          {/* Banner Info Verifikasi */}
          <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-100 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Pembayaran akan diverifikasi oleh pengelola maksimal 1x24 jam setelah bukti diunggah.
            </p>
          </div>

          {/* Tombol Aksi */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={!previewBase64 || submitting}
              className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-50 text-white text-xs font-semibold shadow-sm shadow-blue-600/20 transition-all inline-flex items-center gap-1.5 cursor-pointer"
            >
              {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Kirim</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}