import { useState } from 'react';
import { X, Upload, Loader2, BedDouble } from 'lucide-react';
import { saveRoom, compressImageToBase64 } from '../../services/roomService';

const AVAILABLE_FACILITIES = [
  'WiFi',
  'Kipas',
  'Kamar Mandi Dalam',
  'Kamar Mandi Luar',
  'Kasur',
  'Lemari',
  'Meja',
  'Listrik Meteran Sendiri',
  'Listrik Include',
];

const EXCLUSIVE_PAIRS = {
  'Kamar Mandi Dalam': 'Kamar Mandi Luar',
  'Kamar Mandi Luar': 'Kamar Mandi Dalam',
  'Listrik Meteran Sendiri': 'Listrik Include',
  'Listrik Include': 'Listrik Meteran Sendiri',
};

export default function RoomFormModal({ room, onClose }) {
  const isEdit = Boolean(room);

  const [roomNumber, setRoomNumber] = useState(room?.room_number || '');
  const [floor, setFloor] = useState(room?.floor || 'Lantai 1');
  const [status, setStatus] = useState(room?.status || 'tersedia');
  const [priceDaily, setPriceDaily] = useState(room?.price?.daily ?? 100000);
  const [priceMonthly, setPriceMonthly] = useState(room?.price?.monthly ?? 800000);
  const [priceYearly, setPriceYearly] = useState(room?.price?.yearly ?? 8000000);
  const [facilities, setFacilities] = useState(
    room?.facilities?.length
      ? room.facilities
      : ['WiFi', 'Kamar Mandi Dalam', 'Kasur', 'Lemari', 'Meja', 'Listrik Include']
  );
  const [imageUrl, setImageUrl] = useState(room?.image_url || '');
  const [saving, setSaving] = useState(false);

  const toggleFacility = (fac) => {
    setFacilities((prev) => {
      if (prev.includes(fac)) {
        return prev.filter((item) => item !== fac);
      }
      const opposite = EXCLUSIVE_PAIRS[fac];
      const filtered = opposite ? prev.filter((item) => item !== opposite) : prev;
      return [...filtered, fac];
    });
  };

  const handleImageFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const base64 = await compressImageToBase64(file);
      setImageUrl(base64);
    } catch (err) {
      alert(`Gagal memproses gambar: ${err.message}`);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!roomNumber.trim()) return;

    setSaving(true);
    try {
      const targetId = isEdit
        ? room.id
        : roomNumber
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '') || `room-${Date.now()}`;

      await saveRoom(targetId, {
        room_number: roomNumber.trim(),
        floor,
        priceDaily: Number(priceDaily) || 0,
        priceMonthly: Number(priceMonthly) || 0,
        priceYearly: Number(priceYearly) || 0,
        facilities,
        status,
        image_url: imageUrl.trim(),
      });

      onClose();
    } catch (err) {
      alert(`Gagal menyimpan data kamar: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 max-w-lg w-full shadow-xl overflow-hidden my-8">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary-light text-primary flex items-center justify-center">
              <BedDouble className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                {isEdit ? `Edit Kamar ${room.room_number}` : 'Tambah Unit Kamar Baru'}
              </h3>
              <p className="text-[11px] text-slate-400">
                Lengkapi informasi unit kamar kontrakan HINDOM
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

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Nomor Kamar *
              </label>
              <input
                type="text"
                required
                placeholder="101"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Lantai
              </label>
              <select
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-primary"
              >
                <option value="Lantai 1">Lantai 1</option>
                <option value="Lantai 2">Lantai 2</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-primary"
              >
                <option value="tersedia">Tersedia</option>
                <option value="terisi">Terisi</option>
              </select>
            </div>
          </div>

          {/* Tarif Sewa */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Tarif Harian (Rp)
              </label>
              <input
                type="number"
                min="0"
                value={priceDaily}
                onChange={(e) => setPriceDaily(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Tarif Bulanan (Rp) *
              </label>
              <input
                type="number"
                min="0"
                required
                value={priceMonthly}
                onChange={(e) => setPriceMonthly(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Tarif Tahunan (Rp)
              </label>
              <input
                type="number"
                min="0"
                value={priceYearly}
                onChange={(e) => setPriceYearly(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          {/* Fasilitas */}
          <div>
            <label className="block font-bold text-slate-700 mb-1.5">
              Fasilitas Kamar
            </label>
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_FACILITIES.map((fac) => {
                const active = facilities.includes(fac);
                return (
                  <button
                    key={fac}
                    type="button"
                    onClick={() => toggleFacility(fac)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-primary text-white border-primary'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-primary/50'
                    }`}
                  >
                    {fac}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Foto Kamar */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Foto Kamar (Upload File atau URL)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="https://... atau upload file di sebelah"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary"
              />
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>Pilih File</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageFile}
                  className="hidden"
                />
              </label>
            </div>
            {imageUrl && (
              <img
                src={imageUrl}
                alt="Preview Kamar"
                className="mt-2 h-28 w-full object-cover rounded-xl border border-slate-200"
              />
            )}
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white font-semibold shadow-sm disabled:opacity-50 cursor-pointer"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isEdit ? 'Simpan Perubahan' : 'Simpan Kamar'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}