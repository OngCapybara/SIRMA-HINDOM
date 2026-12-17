import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Trash2, Download, Loader2 } from 'lucide-react';
import Swal from 'sweetalert2';
import { resetTransactionData } from '../../services/settingsService';

const CONFIRM_PHRASE = 'reset-data-sekarang';

export default function DangerZoneResetCard() {
  const navigate = useNavigate();
  const [isResetting, setIsResetting] = useState(false);

  const handleResetFlow = async () => {
    // Tahap 1: Pengingat Unduh Laporan CSV
    const backupStep = await Swal.fire({
      title: 'Sudah Unduh Laporan?',
      html: `Tindakan ini akan <b>menghapus seluruh data transaksi &amp; riwayat sewa</b> (termasuk kas terverifikasi) secara permanen.<br/><br/>Sangat disarankan untuk mengunduh <b>Laporan (CSV)</b> di halaman Transaksi terlebih dahulu sebagai arsip.`,
      icon: 'warning',
      showDenyButton: true,
      showCancelButton: true,
      confirmButtonColor: '#e11d48', // rose-600
      denyButtonColor: '#2563eb',    // blue-600
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Sudah, Lanjut Reset',
      denyButtonText: 'Unduh Laporan Dulu',
      cancelButtonText: 'Batal',
      reverseButtons: true,
    });

    if (backupStep.isDenied) {
      navigate('/admin/transaksi');
      return;
    }

    if (!backupStep.isConfirmed) return;

    // Tahap 2: Konfirmasi ketik frasa ala GitHub
    const confirmStep = await Swal.fire({
      title: 'Konfirmasi Penghapusan Data',
      html: `Untuk melanjutkan, ketik persis teks di bawah ini:<br/><code style="display:inline-block;margin-top:8px;padding:4px 10px;background:#f1f5f9;color:#e11d48;font-weight:700;border-radius:8px;user-select:all;">${CONFIRM_PHRASE}</code>`,
      input: 'text',
      inputPlaceholder: `Ketik ${CONFIRM_PHRASE}`,
      inputAttributes: {
        autocapitalize: 'off',
        autocorrect: 'off',
      },
      icon: 'error',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Hapus Permanen',
      cancelButtonText: 'Batal',
      preConfirm: (value) => {
        if (value !== CONFIRM_PHRASE) {
          Swal.showValidationMessage(
            `Teks tidak sesuai! Harus persis "${CONFIRM_PHRASE}"`
          );
          return false;
        }
        return true;
      },
    });

    if (!confirmStep.isConfirmed) return;

    // Eksekusi Reset
    setIsResetting(true);
    try {
      await resetTransactionData();
      Swal.fire({
        title: 'Data Berhasil Direset!',
        text: 'Seluruh transaksi dan riwayat sewa telah dibersihkan. Status kamar kembali tersedia.',
        icon: 'success',
        confirmButtonColor: '#2563eb',
      });
    } catch (err) {
      Swal.fire({
        title: 'Gagal Mereset Data',
        text: err.message,
        icon: 'error',
        confirmButtonColor: '#2563eb',
      });
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-rose-200 overflow-hidden shadow-2xs">
      <div className="px-6 py-4 bg-rose-50/70 border-b border-rose-100 flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
          <AlertTriangle className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-sm font-extrabold text-rose-700">
            Danger Zone — Reset Data Transaksi
          </h3>
          <p className="text-[11px] text-rose-600/80">
            Gunakan fitur ini untuk membersihkan data uji coba sebelum serah terima atau awal periode baru.
          </p>
        </div>
      </div>

      <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-bold text-slate-900">
            Hapus semua data pembayaran &amp; kontrak sewa
          </p>
          <p className="text-[11px] text-slate-500 leading-relaxed max-w-xl">
            Data akun penyewa (<strong>Users</strong>), daftar unit (<strong>Kamar</strong>), dan pengaturan web tetap aman. Jangan lupa unduh{' '}
            <button
              type="button"
              onClick={() => navigate('/admin/transaksi')}
              className="inline-flex items-center gap-1 text-primary font-semibold hover:underline cursor-pointer"
            >
              <Download className="w-3 h-3" />
              Laporan CSV
            </button>{' '}
            terlebih dahulu.
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetFlow}
          disabled={isResetting}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-semibold shadow-sm shrink-0 cursor-pointer"
        >
          {isResetting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Mereset...</span>
            </>
          ) : (
            <>
              <Trash2 className="w-4 h-4" />
              <span>Reset Data</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}