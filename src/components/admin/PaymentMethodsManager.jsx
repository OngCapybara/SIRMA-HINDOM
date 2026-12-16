import { useState } from 'react';
import {
  CreditCard,
  Wallet,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
} from 'lucide-react';

export default function PaymentMethodsManager({ methods, onChange }) {
  const [type, setType] = useState('bank'); // 'bank' | 'ewallet'
  const [provider, setProvider] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountHolder, setAccountHolder] = useState('');
  const [editingId, setEditingId] = useState(null);

  const resetForm = () => {
    setType('bank');
    setProvider('');
    setAccountNumber('');
    setAccountHolder('');
    setEditingId(null);
  };

  const handleAddOrUpdate = () => {
    if (!provider.trim() || !accountNumber.trim() || !accountHolder.trim()) {
      alert('Lengkapi nama Bank/E-Wallet, nomor rekening/HP, dan atas nama.');
      return;
    }

    if (editingId) {
      onChange(
        methods.map((item) =>
          item.id === editingId
            ? {
                ...item,
                type,
                provider: provider.trim(),
                accountNumber: accountNumber.trim(),
                accountHolder: accountHolder.trim(),
              }
            : item
        )
      );
    } else {
      onChange([
        ...methods,
        {
          id: `pm-${Date.now()}`,
          type,
          provider: provider.trim(),
          accountNumber: accountNumber.trim(),
          accountHolder: accountHolder.trim(),
        },
      ]);
    }
    resetForm();
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setType(item.type || 'bank');
    setProvider(item.provider);
    setAccountNumber(item.accountNumber);
    setAccountHolder(item.accountHolder);
  };

  const handleDelete = (id) => {
    if (methods.length <= 1) {
      alert('Minimal sisakan 1 metode pembayaran aktif untuk penyewa.');
      return;
    }
    onChange(methods.filter((m) => m.id !== id));
    if (editingId === id) resetForm();
  };

  return (
    <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-4">
      {/* Header Kartu */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CreditCard className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">
              Daftar Rekening &amp; E-Wallet
            </h2>
            <p className="text-[11px] text-slate-400">
              Pilihan transfer yang tampil di halaman pembayaran penyewa
            </p>
          </div>
        </div>
        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
          {methods.length} Aktif
        </span>
      </div>

      {/* Form Tambah / Edit Metode Transfer */}
      <div className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/70 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold text-slate-700">
            {editingId ? 'Edit Metode Pembayaran' : 'Tambah Bank / E-Wallet Baru'}
          </span>
          <div className="inline-flex rounded-lg bg-white border border-slate-200 p-0.5 text-[10px] font-bold">
            <button
              type="button"
              onClick={() => setType('bank')}
              className={`px-2.5 py-1 rounded-md cursor-pointer ${
                type === 'bank'
                  ? 'bg-primary text-white'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Transfer Bank
            </button>
            <button
              type="button"
              onClick={() => setType('ewallet')}
              className={`px-2.5 py-1 rounded-md cursor-pointer ${
                type === 'ewallet'
                  ? 'bg-primary text-white'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              E-Wallet
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            type="text"
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            placeholder={
              type === 'bank'
                ? 'Nama Bank (mis. Bank BRI, Mandiri)'
                : 'Nama E-Wallet (mis. DANA, GoPay, OVO)'
            }
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:border-primary"
          />
          <input
            type="text"
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value)}
            placeholder={
              type === 'bank' ? 'Nomor Rekening' : 'Nomor HP E-Wallet'
            }
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:border-primary"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={accountHolder}
            onChange={(e) => setAccountHolder(e.target.value)}
            placeholder="Atas Nama Pemilik (mis. Ibu Tuti)"
            className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:border-primary"
          />
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleAddOrUpdate}
              className="inline-flex items-center justify-center gap-1 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
            >
              {editingId ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
              <span>{editingId ? 'Update' : 'Tambah'}</span>
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="p-2 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-800 cursor-pointer"
                title="Batal Edit"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Daftar Metode Tersimpan */}
      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
        {methods.map((item) => (
          <div
            key={item.id}
            className="p-3 rounded-xl border border-slate-200/80 bg-white flex items-center justify-between gap-3 hover:border-primary/40 transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  item.type === 'ewallet'
                    ? 'bg-purple-50 text-purple-600'
                    : 'bg-blue-50 text-primary'
                }`}
              >
                {item.type === 'ewallet' ? (
                  <Wallet className="w-4 h-4" />
                ) : (
                  <CreditCard className="w-4 h-4" />
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="font-extrabold text-slate-900 truncate">
                    {item.provider}
                  </p>
                  <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 text-[9px] font-bold uppercase">
                    {item.type === 'ewallet' ? 'E-Wallet' : 'Bank'}
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-primary truncate">
                  {item.accountNumber}{' '}
                  <span className="text-slate-400 font-normal">
                    • a.n. {item.accountHolder}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => handleEdit(item)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-primary hover:bg-blue-50 cursor-pointer"
                title="Edit"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                title="Hapus"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}