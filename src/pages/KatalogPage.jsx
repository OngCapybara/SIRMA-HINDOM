import { useEffect, useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { ShieldCheck, Loader2, DoorOpen } from 'lucide-react';
import { subscribeRooms } from '../services/roomService';
import BookingModal from '../components/BookingModal';
import KatalogFilterBar from '../components/katalog/KatalogFilterBar';
import KatalogRoomCard from '../components/katalog/KatalogRoomCard';

export default function KatalogPage() {
  const { openChat } = useOutletContext() || {};

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [priceFilter, setPriceFilter] = useState('all');
  const [facilityFilter, setFacilityFilter] = useState('all');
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

          <div className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>{availableCount} Kamar Tersedia</span>
          </div>
        </div>

        {/* Bar Filter & Pencarian */}
        <KatalogFilterBar
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          priceFilter={priceFilter}
          onPriceChange={setPriceFilter}
          facilityFilter={facilityFilter}
          onFacilityChange={setFacilityFilter}
        />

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
            <h3 className="text-base font-bold text-slate-900">
              Belum ada unit kamar ditampilkan
            </h3>
            <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
              Unit kamar belum ditambahkan oleh pengelola atau tidak ada kamar yang cocok dengan filter pencarian Anda.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {filteredRooms.map((room) => (
              <KatalogRoomCard
                key={room.id}
                room={room}
                onBook={setSelectedBookingRoom}
              />
            ))}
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
                Seluruh Kamar Siap Huni &amp; Terverifikasi
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Unit dilengkapi fasilitas pilihan seperti WiFi, kasur, lemari, meja, serta opsi listrik meteran mandiri maupun include di Pesisir Barat.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openChat}
            className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-primary hover:bg-blue-50/50 text-xs font-semibold text-primary transition-colors shrink-0 cursor-pointer"
          >
            Tanya Syarat Sewa
          </button>
        </div>
      </div>

      <BookingModal
        room={selectedBookingRoom}
        onClose={() => setSelectedBookingRoom(null)}
      />
    </div>
  );
}