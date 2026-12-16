import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  DoorClosed,
  Search,
  Plus,
  Pencil,
  Trash2,
  DoorOpen,
} from 'lucide-react';
import { subscribeRooms, deleteRoom } from '../../services/roomService';
import { formatRupiah } from '../../utils/formatters';
import RoomFormModal from '../../components/admin/RoomFormModal';

export default function AdminRoomsPage() {
  const [searchParams] = useSearchParams();
  const [rooms, setRooms] = useState([]);
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [floorFilter, setFloorFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);

  useEffect(() => {
    const unsub = subscribeRooms(setRooms);
    return () => unsub();
  }, []);

  const filteredRooms = useMemo(() => {
    return rooms.filter((r) => {
      const matchSearch =
        r.room_number?.toLowerCase().includes(search.toLowerCase()) ||
        r.floor?.toLowerCase().includes(search.toLowerCase());
      const matchFloor = floorFilter === 'all' || r.floor === floorFilter;
      const matchStatus = statusFilter === 'all' || r.status === statusFilter;
      return matchSearch && matchFloor && matchStatus;
    });
  }, [rooms, search, floorFilter, statusFilter]);

  const availableCount = rooms.filter((r) => r.status !== 'terisi').length;
  const occupiedCount = rooms.filter((r) => r.status === 'terisi').length;

  const handleDelete = async (room) => {
    if (!window.confirm(`Hapus permanen data kamar ${room.room_number}?`)) return;
    await deleteRoom(room.id);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Kelola Data Kamar
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Atur status ketersediaan kamar, foto, fasilitas, dan tarif bulanan.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingRoom(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold shadow-sm shadow-blue-600/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Kamar</span>
        </button>
      </div>

      {/* 3 Kartu Ringkasan */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center gap-4 shadow-2xs">
          <div className="w-11 h-11 rounded-2xl bg-blue-50 text-primary flex items-center justify-center">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-lg font-extrabold text-slate-900">
              {rooms.length} Kamar
            </p>
            <p className="text-[11px] text-slate-400">Total Unit Terdaftar</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center gap-4 shadow-2xs">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-lg font-extrabold text-slate-900">
              {availableCount} Kamar
            </p>
            <p className="text-[11px] font-semibold text-emerald-600">
              Tersedia Siap Huni
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center gap-4 shadow-2xs">
          <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <DoorClosed className="w-5 h-5" />
          </div>
          <div>
            <p className="text-lg font-extrabold text-slate-900">
              {occupiedCount} Kamar
            </p>
            <p className="text-[11px] font-semibold text-rose-600">
              Terisi Penyewa
            </p>
          </div>
        </div>
      </div>

      {/* Filter & Tabel */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-4 sm:px-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nomor kamar atau lantai..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:bg-white focus:border-primary"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={floorFilter}
              onChange={(e) => setFloorFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white cursor-pointer"
            >
              <option value="all">Semua Lantai</option>
              <option value="Lantai 1">Lantai 1</option>
              <option value="Lantai 2">Lantai 2</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white cursor-pointer"
            >
              <option value="all">Semua Status</option>
              <option value="tersedia">Tersedia</option>
              <option value="terisi">Terisi</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-bold text-slate-400 uppercase">
                <th className="py-3.5 px-6 w-14">No</th>
                <th className="py-3.5 px-4">Foto</th>
                <th className="py-3.5 px-4">Nomor Kamar &amp; Tipe</th>
                <th className="py-3.5 px-4">Fasilitas</th>
                <th className="py-3.5 px-4">Harga Sewa</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredRooms.map((room, idx) => {
                const isOccupied = room.status === 'terisi';
                return (
                  <tr key={room.id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 px-6 font-semibold text-slate-400">
                      {String(idx + 1).padStart(2, '0')}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="w-16 h-11 rounded-xl bg-slate-100 overflow-hidden flex items-center justify-center">
                        {room.image_url ? (
                          <img
                            src={room.image_url}
                            alt={room.room_number}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <DoorOpen className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-extrabold text-slate-900">
                        {room.room_number}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {room.floor || 'Lantai 1'} • Standard Room
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1">
                        {(room.facilities || []).map((fac) => (
                          <span
                            key={fac}
                            className="px-2 py-0.5 rounded-md bg-blue-50 text-primary text-[10px] font-semibold"
                          >
                            {fac}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-extrabold text-primary">
                        Rp {formatRupiah(room.price?.monthly)}
                      </span>
                      <span className="text-[11px] text-slate-400"> /bln</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          isOccupied
                            ? 'bg-rose-50 text-rose-600'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isOccupied ? 'bg-rose-500' : 'bg-emerald-500'
                          }`}
                        />
                        <span>{isOccupied ? 'Terisi' : 'Tersedia'}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingRoom(room);
                            setModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-primary text-primary text-xs font-semibold bg-white cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Lihat / Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(room)}
                          className="p-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                          title="Hapus Kamar"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <RoomFormModal
          room={editingRoom}
          onClose={() => {
            setModalOpen(false);
            setEditingRoom(null);
          }}
        />
      )}
    </div>
  );
}