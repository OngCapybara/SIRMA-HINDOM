import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  Building2,
  Snowflake,
  Wifi,
  Bath,
  ArrowRight,
  Lock,
  ShieldCheck,
  Loader2,
  DoorOpen,
} from 'lucide-react';
import { subscribeRooms } from '../services/roomService';
import BookingModal from '../components/BookingModal';

const formatRupiah = (angka) => {
  return new Intl.NumberFormat('id-ID').format(angka || 0);
};

export default function KatalogPage() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter states
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'tersedia' | 'terisi'
  const [searchQuery, setSearchQuery] = useState('');
  const [priceFilter, setPriceFilter] = useState('all'); // 'all' | 'under-1m' | '1m-1.5m' | 'above-1.5m'
  const [facilityFilter, setFacilityFilter] = useState('all'); // 'all' | 'AC' | 'WiFi' | 'Kamar Mandi'
  const [selectedBookingRoom, setSelectedBookingRoom] = useState(null);

  useEffect(() => {
    const unsubscribe = subscribeRooms((data) => {
      setRooms(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const availableCount = useMemo(
    () => rooms.filter((r) => r.status === 'tersedia').length,
    [rooms]
  );

  const filteredRooms = useMemo(() => {
    return rooms.filter((room) => {
      if (statusFilter !== 'all' && room.status !== statusFilter) return false;

      if (
        searchQuery.trim() &&
        !room.room_number?.toLowerCase().includes(searchQuery.trim().toLowerCase())
      ) {
        return false;
      }

      const monthly = room.price?.monthly || 0;
      if (priceFilter === 'under-1m' && monthly >= 1000000) return false;
      if (priceFilter === '1m-1.5m' && (monthly < 1000000 || monthly > 1500000)) return false;
      if (priceFilter === 'above-1.5m' && monthly <= 1500000) return false;

      if (
        facilityFilter !== 'all' &&
        !(room.facilities || []).some(
          (f) => f.toLowerCase() === facilityFilter.toLowerCase()
        )
      ) {
        return false;
      }

      return true;
    });
  }, [rooms, statusFilter, searchQuery, priceFilter, facilityFilter]);

  const renderFacilityIcon = (facility) => {
    const lower = facility.toLowerCase();
    if (lower.includes('ac')) return <Snowflake className="w-3.5 h-3.5 text-slate-400" />;
    if (lower.includes('wifi')) return <Wifi className="w-3.5 h-3.5 text-slate-400" />;
    return <Bath className="w-3.5 h-3.5 text-slate-400" />;
  };

  return (
    <div className="flex-1 bg-slate-50/70 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb & Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <nav className="flex items-center gap-1.5 text-xs text-slate-400 mb-2">
              <Link to="/" className="hover:text-primary">
                Pesisir Barat
              </Link>
              <span>›</span>
              <span className="text-slate-600 font-medium">Katalog Kamar</span>
            </nav>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Katalog Unit Kamar
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Pilih kamar yang sesuai dengan kebutuhan Anda.
            </p>
          </div>

          {/* Pill Badge Jumlah Tersedia */}
          <div className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>{availableCount} Kamar Tersedia</span>
          </div>
        </div>

        {/* Bar Filter & Pencarian */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-3 mb-8 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 shadow-2xs">
          {/* Tab Status */}
          <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl">
            {[
              { id: 'all', label: 'Semua Kamar' },
              { id: 'tersedia', label: 'Tersedia Saja' },
              { id: 'terisi', label: 'Terisi' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-white text-primary shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search & Dropdown Filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 lg:max-w-2xl">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nomor kamar..."
                className="w-full pl-9 pr-4 py-2 text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-primary"
              />
            </div>

            <div className="relative">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={priceFilter}
                onChange={(e) => setPriceFilter(e.target.value)}
                className="w-full sm:w-auto pl-8 pr-7 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-primary cursor-pointer"
              >
                <option value="all">Rentang Harga</option>
                <option value="under-1m">Di bawah Rp 1 Jt</option>
                <option value="1m-1.5m">Rp 1 Jt – 1,5 Jt</option>
                <option value="above-1.5m">Di atas Rp 1,5 Jt</option>
              </select>
            </div>

            <div className="relative">
              <Building2 className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={facilityFilter}
                onChange={(e) => setFacilityFilter(e.target.value)}
                className="w-full sm:w-auto pl-8 pr-7 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-primary cursor-pointer"
              >
                <option value="all">Fasilitas Lengkap</option>
                <option value="AC">AC</option>
                <option value="WiFi">WiFi</option>
                <option value="Kamar Mandi">Kamar Mandi</option>
              </select>
            </div>
          </div>
        </div>

        {/* Grid Daftar Kamar */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-slate-400">
            <Loader2 className="w-7 h-7 animate-spin text-primary mb-2" />
            <p className="text-xs">Memuat data kamar real-time...</p>
          </div>
        ) : filteredRooms.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center mb-10">
            <div className="w-12 h-12 rounded-full bg-primary-light text-primary flex items-center justify-center mx-auto mb-3">
              <DoorOpen className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Belum ada unit kamar ditampilkan</h3>
            <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
              Unit kamar belum ditambahkan oleh pengelola atau tidak ada kamar yang cocok dengan filter pencarian Anda.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {filteredRooms.map((room) => {
              const isAvailable = room.status === 'tersedia';
              return (
                <div
                  key={room.id}
                  className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col"
                >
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

                      {/* Fasilitas */}
                      <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                        {(room.facilities || []).slice(0, 3).map((fac, idx) => (
                          <span key={idx} className="inline-flex items-center gap-1">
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
                          onClick={() => setSelectedBookingRoom(room)}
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
            })}
          </div>
        )}

        {/* Banner Info Bawah */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xs">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-primary-light text-primary flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Seluruh Kamar Siap Huni & Terverifikasi
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Semua unit dilengkapi kasur busa tebal, meteran listrik mandiri, dan air bersih PDAM 24 jam di Pesisir Barat.
              </p>
            </div>
          </div>

          <Link
            to="/syarat-ketentuan"
            className="px-4 py-2.5 rounded-xl border border-slate-200 hover:border-primary text-xs font-semibold text-primary transition-colors shrink-0"
          >
            Tanya Syarat Sewa
          </Link>
        </div>
      </div>

      {/* Modal Booking Kamar */}
      <BookingModal
        room={selectedBookingRoom}
        onClose={() => setSelectedBookingRoom(null)}
      />
    </div>
  );
}