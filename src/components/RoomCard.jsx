import {
  Wifi,
  Fan,
  Bath,
  BedDouble,
  DoorClosed,
  Laptop,
  Zap,
  Check,
  ArrowRight,
} from 'lucide-react';
import { formatRupiah } from '../utils/formatters';

const getFacilityIcon = (facility) => {
  const f = facility.toLowerCase();
  if (f.includes('wifi')) return <Wifi className="w-3.5 h-3.5" />;
  if (f.includes('kipas')) return <Fan className="w-3.5 h-3.5" />;
  if (f.includes('mandi')) return <Bath className="w-3.5 h-3.5" />;
  if (f.includes('kasur')) return <BedDouble className="w-3.5 h-3.5" />;
  if (f.includes('lemari')) return <DoorClosed className="w-3.5 h-3.5" />;
  if (f.includes('meja')) return <Laptop className="w-3.5 h-3.5" />;
  if (f.includes('listrik')) return <Zap className="w-3.5 h-3.5" />;
  return <Check className="w-3.5 h-3.5" />;
};

export default function RoomCard({ room, onBook }) {
  const isAvailable = room.status !== 'terisi';
  const facilities = room.facilities || [];

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-2xs hover:shadow-md transition-shadow flex flex-col">
      {/* Foto Kamar + Badge Status */}
      <div className="relative h-52 bg-slate-100 overflow-hidden">
        {room.image_url ? (
          <img
            src={room.image_url}
            alt={`Kamar ${room.room_number}`}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
            Belum ada foto kamar
          </div>
        )}

        <span
          className={`absolute top-3.5 right-3.5 px-3 py-1 rounded-full text-[11px] font-bold shadow-xs ${
            isAvailable
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80'
              : 'bg-rose-50 text-rose-600 border border-rose-200/80'
          }`}
        >
          {isAvailable ? 'Tersedia' : 'Terisi'}
        </span>
      </div>

      {/* Detail Kamar */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-slate-900">
              {room.room_number}
            </h3>
            <span className="text-xs font-medium text-slate-400">
              {room.floor || 'Lantai 1'}
            </span>
          </div>

          {/* Daftar Fasilitas Dinamis */}
          <div className="flex flex-wrap gap-1.5">
            {facilities.map((fac) => (
              <span
                key={fac}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-50 border border-slate-100 text-[11px] font-medium text-slate-600"
              >
                <span className="text-slate-400">{getFacilityIcon(fac)}</span>
                <span>{fac}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Harga & Tombol Booking */}
        <div className="pt-2 space-y-3">
          <div>
            <span className="text-lg font-extrabold text-primary">
              Rp {formatRupiah(room.price?.monthly)}
            </span>
            <span className="text-xs text-slate-400"> /bulan</span>
          </div>

          <button
            type="button"
            disabled={!isAvailable}
            onClick={() => onBook(room)}
            className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
              isAvailable
                ? 'bg-primary hover:bg-primary-hover text-white shadow-sm shadow-blue-600/20 cursor-pointer'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}
          >
            <span>{isAvailable ? 'Booking Kamar' : 'Kamar Sudah Terisi'}</span>
            {isAvailable && <ArrowRight className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );
}