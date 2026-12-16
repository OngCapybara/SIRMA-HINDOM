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
  Lock,
  DoorOpen,
} from 'lucide-react';
import { formatRupiah } from '../../utils/formatters';

const renderFacilityIcon = (facility) => {
  const lower = facility.toLowerCase();
  if (lower.includes('wifi')) return <Wifi className="w-3.5 h-3.5 text-slate-400" />;
  if (lower.includes('kipas')) return <Fan className="w-3.5 h-3.5 text-slate-400" />;
  if (lower.includes('mandi')) return <Bath className="w-3.5 h-3.5 text-slate-400" />;
  if (lower.includes('kasur')) return <BedDouble className="w-3.5 h-3.5 text-slate-400" />;
  if (lower.includes('lemari')) return <DoorClosed className="w-3.5 h-3.5 text-slate-400" />;
  if (lower.includes('meja')) return <Laptop className="w-3.5 h-3.5 text-slate-400" />;
  if (lower.includes('listrik')) return <Zap className="w-3.5 h-3.5 text-slate-400" />;
  return <Check className="w-3.5 h-3.5 text-slate-400" />;
};

export default function KatalogRoomCard({ room, onBook }) {
  const isAvailable = room.status === 'tersedia';

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col">
      {/* Thumbnail Foto Kamar */}
      <div className="relative h-48 bg-slate-100 overflow-hidden">
        {room.image_url ? (
          <img
            src={room.image_url}
            alt={`Kamar ${room.room_number}`}
            className={`w-full h-full object-cover transition-transform duration-300 hover:scale-105 ${
              !isAvailable ? 'grayscale-[25%] opacity-90' : ''
            }`}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
            <DoorOpen className="w-8 h-8 mb-1 opacity-50" />
            <span className="text-[11px]">Foto belum diunggah</span>
          </div>
        )}

        {/* Badge Status Kanan Atas */}
        <span
          className={`absolute top-3 right-3 px-3 py-1 rounded-full text-[11px] font-bold shadow-xs ${
            isAvailable
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-rose-50 text-rose-600 border border-rose-200'
          }`}
        >
          {isAvailable ? 'Tersedia' : 'Terisi'}
        </span>
      </div>

      {/* Detail Kamar */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-slate-900">
              {room.room_number}
            </h2>
            <span className="text-[11px] text-slate-400 font-medium">
              {room.floor || 'Lantai 1'}
            </span>
          </div>

          {/* Fasilitas Lengkap dari Firestore */}
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600">
            {(room.facilities || []).map((fac, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-50 border border-slate-100"
              >
                {renderFacilityIcon(fac)}
                <span>{fac}</span>
              </span>
            ))}
          </div>

          <div className="my-4 border-t border-slate-100" />

          {/* Harga */}
          <div className="flex items-baseline gap-1">
            <span
              className={`text-base font-extrabold ${
                isAvailable ? 'text-primary' : 'text-slate-700'
              }`}
            >
              Rp {formatRupiah(room.price?.monthly)}
            </span>
            <span className="text-[11px] text-slate-400">/bulan</span>
          </div>
        </div>

        {/* Tombol Aksi */}
        <div className="mt-4">
          {isAvailable ? (
            <button
              type="button"
              onClick={() => onBook(room)}
              className="w-full bg-primary hover:bg-primary-hover text-white text-xs font-semibold py-2.5 px-4 rounded-xl shadow-2xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Booking Kamar</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              disabled
              className="w-full bg-slate-100 text-slate-400 text-xs font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 cursor-not-allowed"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Tidak Tersedia</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}