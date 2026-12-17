import { useState } from 'react';
import { CalendarClock, CalendarPlus, LogOut, AlertTriangle, Eye } from 'lucide-react';
import { getDurationLabel } from '../../utils/formatters';
import { completeRentContract } from '../../services/rentService';
import Swal from 'sweetalert2';
import ExtendRentModal from './ExtendRentModal';
import TenantDetailModal from './TenantDetailModal';

const getRemainingDaysBadge = (dueDateStr) => {
  if (!dueDateStr) return null;
  const months = {
    jan: 0, feb: 1, mar: 2, apr: 3, mei: 4,
    jun: 5, jul: 6, agu: 7, agt: 7, sep: 8, okt: 9, nov: 10, des: 11,
  };
  const parts = dueDateStr.trim().split(/\s+/);
  if (parts.length !== 3) return null;

  const day = parseInt(parts[0], 10);
  const monthIdx = months[parts[1].toLowerCase().slice(0, 3)];
  const year = parseInt(parts[2], 10);
  if (isNaN(day) || monthIdx === undefined || isNaN(year)) return null;

  const due = new Date(year, monthIdx, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const diffDays = Math.ceil((due - today) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200 text-[10px] font-bold">
        <AlertTriangle className="w-3 h-3" />
        Lewat {Math.abs(diffDays)} hari
      </span>
    );
  }
  if (diffDays <= 3) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold">
        <AlertTriangle className="w-3 h-3" />
        {diffDays === 0 ? 'Jatuh tempo hari ini' : `Sisa ${diffDays} hari`}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
      Sisa {diffDays} hari
    </span>
  );
};

export default function ActiveRentsMonitorSection({ rents, rooms = [] }) {
  const [extendingRent, setExtendingRent] = useState(null);
  const [selectedTenantRent, setSelectedTenantRent] = useState(null);
  const [completingId, setCompletingId] = useState(null);

  const activeRents = rents.filter((r) => r.status === 'active');

  const handleCheckout = async (rent) => {
    const result = await Swal.fire({
      title: 'Selesaikan Kontrak Sewa?',
      html: `Kontrak <b>Kamar ${rent.room_number}</b> atas nama <b>${rent.userName}</b> akan diselesaikan. Status kamar akan kembali menjadi <b>Tersedia</b>.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e11d48', // rose-600
      cancelButtonColor: '#64748b',  // slate-500
      confirmButtonText: 'Ya, Selesaikan',
      cancelButtonText: 'Batal',
      reverseButtons: true,
    });
  
    if (!result.isConfirmed) return;
  
    setCompletingId(rent.id);
      try {
        await completeRentContract(rent);
        Swal.fire({
          title: 'Berhasil!',
          text: `Kontrak Kamar ${rent.room_number} telah diselesaikan.`,
          icon: 'success',
          timer: 1800,
          showConfirmButton: false,
        });
      } catch (err) {
        Swal.fire({
          title: 'Gagal Menyelesaikan Kontrak',
          text: err.message,
          icon: 'error',
          confirmButtonColor: '#2563eb',
        });
      } finally {
        setCompletingId(null);
      }
    };

  const selectedRoomObj = extendingRent
    ? rooms.find((rm) => rm.id === extendingRent.roomId) || null
    : null;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-primary flex items-center justify-center">
            <CalendarClock className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">
              Pantauan Masa Aktif &amp; Jatuh Tempo Kamar
            </h2>
            <p className="text-[11px] text-slate-400">
              Monitor tenggat sewa penyewa aktif, proses perpanjangan, atau checkout kamar
            </p>
          </div>
        </div>

        <span className="px-3 py-1 rounded-full bg-blue-50 text-primary text-xs font-bold">
          {activeRents.length} Kontrak Aktif
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <th className="py-3 px-6">Unit Kamar</th>
              <th className="py-3 px-4">Penyewa</th>
              <th className="py-3 px-4">Periode Sewa</th>
              <th className="py-3 px-4">Jatuh Tempo</th>
              <th className="py-3 px-4">Status Tenggat</th>
              <th className="py-3 px-6 text-right">Aksi Kontrak</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-xs">
            {activeRents.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-slate-400">
                  Belum ada kontrak kamar aktif saat ini.
                </td>
              </tr>
            ) : (
              activeRents.map((rent) => (
                <tr key={rent.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-6">
                    <p className="font-extrabold text-slate-900">
                      Kamar {rent.room_number}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {rent.floor || 'Lantai 1'} • Paket {getDurationLabel(rent.durationType)}
                    </p>
                  </td>

                  <td className="py-3.5 px-4">
                    <p className="font-bold text-slate-900">{rent.userName}</p>
                    <p className="text-[11px] text-slate-400">{rent.userEmail || '-'}</p>
                  </td>

                  <td className="py-3.5 px-4 text-slate-600 font-medium">
                    {rent.start_date || '-'} – {rent.due_date || '-'}
                  </td>

                  <td className="py-3.5 px-4 font-extrabold text-slate-900">
                    {rent.due_date || '-'}
                  </td>

                  <td className="py-3.5 px-4">
                    {getRemainingDaysBadge(rent.due_date)}
                  </td>

                  <td className="py-3.5 px-6 text-right">
                    <div className="inline-flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedTenantRent(rent)}
                        title="Lihat Detail Penyewa"
                        className="inline-flex items-center justify-center p-1.5 rounded-xl border border-slate-200 hover:border-primary hover:bg-blue-50 text-slate-600 hover:text-primary transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setExtendingRent(rent)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary hover:bg-primary-hover text-white font-semibold shadow-2xs cursor-pointer"
                      >
                        <CalendarPlus className="w-3.5 h-3.5" />
                        <span>Perpanjang</span>
                      </button>

                      <button
                        type="button"
                        disabled={completingId === rent.id}
                        onClick={() => handleCheckout(rent)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-rose-300 hover:bg-rose-50 text-slate-600 hover:text-rose-600 font-semibold disabled:opacity-50 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Selesai</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ExtendRentModal
        rent={extendingRent}
        room={selectedRoomObj}
        onClose={() => setExtendingRent(null)}
      />

      <TenantDetailModal
        rent={selectedTenantRent}
        onClose={() => setSelectedTenantRent(null)}
      />
    </div>
  );
}