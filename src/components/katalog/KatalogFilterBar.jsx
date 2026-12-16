import { Search, SlidersHorizontal, Building2 } from 'lucide-react';

const FACILITY_OPTIONS = [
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

export default function KatalogFilterBar({
  statusFilter,
  onStatusChange,
  searchQuery,
  onSearchChange,
  priceFilter,
  onPriceChange,
  facilityFilter,
  onFacilityChange,
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-3 mb-8 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 shadow-2xs">
      {/* Tab Status */}
      <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl">
        {[
          { id: 'all', label: 'Semua Kamar' },
          { id: 'tersedia', label: 'Tersedia' },
          { id: 'terisi', label: 'Terisi' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onStatusChange(tab.id)}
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
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nomor kamar..."
            className="w-full pl-9 pr-4 py-2 text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-primary"
          />
        </div>

        <div className="relative">
          <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            value={priceFilter}
            onChange={(e) => onPriceChange(e.target.value)}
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
            onChange={(e) => onFacilityChange(e.target.value)}
            className="w-full sm:w-auto pl-8 pr-7 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-primary cursor-pointer"
          >
            <option value="all">Fasilitas Lengkap</option>
            {FACILITY_OPTIONS.map((fac) => (
              <option key={fac} value={fac}>
                {fac}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}