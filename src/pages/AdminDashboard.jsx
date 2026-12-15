import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LogOut,
  ShieldCheck,
  Plus,
  Pencil,
  Trash2,
  DoorOpen,
  ImagePlus,
  Loader2,
  X,
} from 'lucide-react';
import { logoutUser } from '../services/authService';
import {
  subscribeRooms,
  saveRoom,
  toggleRoomStatus,
  deleteRoom,
  compressImageToBase64,
} from '../services/roomService';

const AVAILABLE_FACILITIES = ['AC', 'WiFi', 'Kamar Mandi', 'Kasur Busa', 'Meteran Mandiri'];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const [roomNumber, setRoomNumber] = useState('');
  const [floor, setFloor] = useState('Lantai 1');
  const [priceDaily, setPriceDaily] = useState('100000');
  const [priceMonthly, setPriceMonthly] = useState('1000000');
  const [priceYearly, setPriceYearly] = useState('10000000');
  const [status, setStatus] = useState('tersedia');
  const [facilities, setFacilities] = useState(['AC', 'WiFi', 'Kamar Mandi']);
  const [imageBase64, setImageBase64] = useState('');

  useEffect(() => {
    const unsubscribe = subscribeRooms((data) => {
      setRooms(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    await logoutUser();
    navigate('/login');
  };

  const openAddModal = () => {
    const nextNum = String(rooms.length + 1).padStart(2, '0');
    setEditingId(null);
    setRoomNumber(`No. ${nextNum}`);
    setFloor(rooms.length >= 4 ? 'Lantai 2' : 'Lantai 1');
    setPriceDaily('100000');
    setPriceMonthly('1000000');
    setPriceYearly('10000000');
    setStatus('tersedia');
    setFacilities(['AC', 'WiFi', 'Kamar Mandi']);
    setImageBase64('');
    setIsModalOpen(true);
  };

  const openEditModal = (room) => {
    setEditingId(room.id);
    setRoomNumber(room.room_number || '');
    setFloor(room.floor || 'Lantai 1');
    setPriceDaily(String(room.price?.daily || 0));
    setPriceMonthly(String(room.price?.monthly || 0));
    setPriceYearly(String(room.price?.yearly || 0));
    setStatus(room.status || 'tersedia');
    setFacilities(room.facilities || []);
    setImageBase64(room.image_url || '');
    setIsModalOpen(true);
  };

  const handleFacilityToggle = (item) => {
    setFacilities((prev) =>
      prev.includes(item) ? prev.filter((f) => f !== item) : [...prev, item]
    );
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToBase64(file);
      setImageBase64(compressed);
    } catch {
      alert('Gagal memproses gambar. Coba pilih file gambar lain.');
    }
  };

  const handleSaveRoom = async (e) => {
    e.preventDefault();
    if (!roomNumber.trim()) return;

    const generatedId =
      editingId ||
      roomNumber
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    try {
      setSaving(true);
      await saveRoom(generatedId, {
        room_number: roomNumber.trim(),
        floor,
        priceDaily,
        priceMonthly,
        priceYearly,
        facilities,
        status,
        image_url: imageBase64,
      });
      setIsModalOpen(false);
    } catch {
      alert('Gagal menyimpan data kamar ke Firestore.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (room) => {
    if (!window.confirm(`Hapus unit kamar ${room.room_number}?`)) return;
    await deleteRoom(room.id);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Bar Admin */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-light text-primary flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">Panel Pengelola HINDOM</h1>
              <p className="text-xs text-slate-500">
                Kelola ketersediaan unit kamar, tarif sewa, dan foto secara real-time.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={openAddModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-primary hover:bg-primary-hover rounded-xl shadow-2xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Kamar</span>
            </button>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar</span>
            </button>
          </div>
        </div>

        {/* Daftar Kamar Real-Time */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-bold text-slate-900">
              Daftar Unit Kamar ({rooms.length} Unit)
            </h2>
          </div>

          {loading ? (
            <div className="py-12 flex justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : rooms.length === 0 ? (
            <div className="py-12 text-center border-2 border-dashed border-slate-200 rounded-2xl">
              <DoorOpen className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">Belum ada data kamar</p>
              <p className="text-xs text-slate-500 mt-1 mb-4">
                Klik tombol &quot;Tambah Kamar&quot; di kanan atas untuk mulai menambahkan unit kamar.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {rooms.map((room) => {
                const isAvailable = room.status === 'tersedia';
                return (
                  <div
                    key={room.id}
                    className="border border-slate-200 rounded-2xl overflow-hidden flex flex-col"
                  >
                    <div className="relative h-36 bg-slate-100">
                      {room.image_url ? (
                        <img
                          src={room.image_url}
                          alt={room.room_number}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
                          Tanpa Foto
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          toggleRoomStatus(room.id, isAvailable ? 'terisi' : 'tersedia')
                        }
                        title="Klik untuk ubah status"
                        className={`absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                          isAvailable
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {isAvailable ? 'Tersedia' : 'Terisi'}
                      </button>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <h3 className="font-bold text-slate-900 text-sm">{room.room_number}</h3>
                          <span className="text-[11px] text-slate-400">{room.floor}</span>
                        </div>
                        <p className="text-xs font-bold text-primary mt-1">
                          Rp {new Intl.NumberFormat('id-ID').format(room.price?.monthly || 0)} /bln
                        </p>
                        <p className="text-[11px] text-slate-500 mt-1">
                          {(room.facilities || []).join(' • ')}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(room)}
                          className="flex-1 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg inline-flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(room)}
                          className="p-1.5 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Modal Tambah / Edit Kamar */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {editingId ? `Edit Unit ${roomNumber}` : 'Tambah Unit Kamar Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRoom} className="mt-4 space-y-4">
              {/* Upload Foto Kamar */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Foto Kamar
                </label>
                <label className="border-2 border-dashed border-slate-200 hover:border-primary rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer transition-colors bg-slate-50/50">
                  {imageBase64 ? (
                    <img
                      src={imageBase64}
                      alt="Preview"
                      className="h-36 w-full object-cover rounded-lg"
                    />
                  ) : (
                    <>
                      <ImagePlus className="w-6 h-6 text-primary mb-1" />
                      <span className="text-xs font-medium text-slate-600">
                        Klik untuk unggah foto kamar (JPG/PNG)
                      </span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nomor Kamar
                  </label>
                  <input
                    type="text"
                    required
                    value={roomNumber}
                    onChange={(e) => setRoomNumber(e.target.value)}
                    placeholder="No. 01"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Lokasi Lantai
                  </label>
                  <select
                    value={floor}
                    onChange={(e) => setFloor(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="Lantai 1">Lantai 1</option>
                    <option value="Lantai 2">Lantai 2</option>
                  </select>
                </div>
              </div>

              {/* Tarif Sewa (Harian, Bulanan, Tahunan) */}
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Tarif Harian (Rp)
                  </label>
                  <input
                    type="number"
                    value={priceDaily}
                    onChange={(e) => setPriceDaily(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Tarif Bulanan (Rp)
                  </label>
                  <input
                    type="number"
                    required
                    value={priceMonthly}
                    onChange={(e) => setPriceMonthly(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Tarif Tahunan (Rp)
                  </label>
                  <input
                    type="number"
                    value={priceYearly}
                    onChange={(e) => setPriceYearly(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              {/* Status Kamar */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Status Ketersediaan
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                >
                  <option value="tersedia">Tersedia</option>
                  <option value="terisi">Terisi</option>
                </select>
              </div>

              {/* Fasilitas */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Fasilitas Kamar
                </label>
                <div className="flex flex-wrap gap-2">
                  {AVAILABLE_FACILITIES.map((item) => {
                    const active = facilities.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => handleFacilityToggle(item)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'bg-primary-light border-primary text-primary'
                            : 'bg-white border-slate-200 text-slate-600'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 rounded-xl cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-xs font-semibold text-white bg-primary hover:bg-primary-hover rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Simpan Kamar</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}