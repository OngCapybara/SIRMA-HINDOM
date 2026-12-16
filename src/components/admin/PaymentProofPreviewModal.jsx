import { X, CheckCircle2, XCircle, Receipt, Calendar, BedDouble } from 'lucide-react';
import { formatRupiah, formatTanggalPendek, getDurationLabel } from '../../utils/formatters';

export default function PaymentProofPreviewModal({
  payment,
  onClose,
  onDecision,
  processingId,
}) {
  if (!payment) return null;

  const isPending = payment.status === 'pending';
  const isProcessing = processingId === payment.id;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 max-w-lg w-full shadow-xl overflow-hidden my-8">
        {/* Header Modal */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-primary flex items-center justify-center">
              <Receipt className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Detail &amp; Bukti Transfer
              </h3>
              <p className="text-[11px] text-slate-400">
                ID: TRK-{payment.id.slice(0, 6).toUpperCase()}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Konten Modal */}
        <div className="p-6 space-y-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 grid grid-cols-2 gap-3">
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400">
                Penyewa
              </span>
              <p className="font-extrabold text-slate-900 mt-0.5">
                {payment.userName}
              </p>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400">
                Nominal Transfer
              </span>
              <p className="font-extrabold text-primary text-sm mt-0.5">
                Rp {formatRupiah(payment.amount)}
              </p>
            </div>

            <div className="flex items-center gap-1.5 text-slate-600">
              <BedDouble className="w-3.5 h-3.5 text-slate-400" />
              <span>
                <strong>{payment.room_number}</strong> ({getDurationLabel(payment.durationType)})
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-slate-600">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>{formatTanggalPendek(payment.created_at)}</span>
            </div>
          </div>

          {/* Gambar Bukti Transfer */}
          <div>
            <p className="font-bold text-slate-700 mb-2">Foto Struk Pembayaran</p>
            {payment.proof_image ? (
              <div className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-900/5 max-h-80 flex items-center justify-center">
                <img
                  src={payment.proof_image}
                  alt="Bukti Transfer"
                  className="max-h-80 w-auto object-contain"
                />
              </div>
            ) : (
              <div className="py-12 text-center rounded-2xl border border-dashed border-slate-200 text-slate-400">
                Gambar bukti transfer tidak tersedia.
              </div>
            )}
          </div>

          {/* Tombol Aksi */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 cursor-pointer"
            >
              Tutup
            </button>

            {isPending && (
              <>
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => {
                    onDecision(payment, 'rejected');
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 font-semibold disabled:opacity-50 cursor-pointer"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Tolak</span>
                </button>

                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => {
                    onDecision(payment, 'verified');
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Konfirmasi Pembayaran</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}