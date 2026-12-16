import { useState } from 'react';
import {
  User,
  Building2,
  CreditCard,
  Save,
  Loader2,
  CheckCircle2,
  KeyRound,
  Mail,
} from 'lucide-react';
import {
  saveGeneralSettings,
  updateAdminProfile,
  sendAdminPasswordReset,
} from '../../services/settingsService';

export default function AdminSettingsForm({ adminProfile, initialSettings }) {
  const [name, setName] = useState(adminProfile?.name || '');
  const [phone, setPhone] = useState(
    adminProfile?.phone_number || initialSettings?.whatsappNumber || ''
  );

  const [propertyName, setPropertyName] = useState(
    initialSettings?.propertyName || 'HINDOM Pesisir Barat'
  );
  const [propertyAddress, setPropertyAddress] = useState(
    initialSettings?.propertyAddress ||
      'Jl. Lintas Barat, Krui, Pesisir Barat, Lampung'
  );
  const [surveyHours, setSurveyHours] = useState(
    initialSettings?.surveyHours || '08.00 – 17.00 WIB'
  );

  const [bankName, setBankName] = useState(
    initialSettings?.bankName || 'Bank Mandiri'
  );
  const [accountNumber, setAccountNumber] = useState(
    initialSettings?.accountNumber || '114-00-1234567-8'
  );
  const [accountHolder, setAccountHolder] = useState(
    initialSettings?.accountHolder || 'Ibu Tuti'
  );

  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const handleSaveAll = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);

    try {
      await Promise.all([
        updateAdminProfile(adminProfile?.uid, {
          name: name.trim(),
          phone_number: phone.trim(),
        }),
        saveGeneralSettings({
          propertyName: propertyName.trim(),
          propertyAddress: propertyAddress.trim(),
          whatsappNumber: phone.trim(),
          surveyHours: surveyHours.trim(),
          bankName: bankName.trim(),
          accountNumber: accountNumber.trim(),
          accountHolder: accountHolder.trim(),
        }),
      ]);

      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3500);
    } catch (err) {
      alert(`Gagal menyimpan pengaturan: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleResetPassword = async () => {
    try {
      await sendAdminPasswordReset(adminProfile?.email);
      setResetSent(true);
    } catch (err) {
      alert(`Gagal mengirim tautan reset password: ${err.message}`);
    }
  };

  return (
    <form onSubmit={handleSaveAll} className="space-y-6 text-xs">
      {/* Baris 1: Profil Pengelola & Keamanan Akun */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Profil Pengelola */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-primary flex items-center justify-center">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">
                Profil Pengelola Utama
              </h2>
              <p className="text-[11px] text-slate-400">
                Informasi pengelola yang tampil pada dashboard &amp; balasan chat
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Nama Pengelola *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Nomor WhatsApp Aktif
              </label>
              <input
                type="text"
                placeholder="0857..."
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Email Login Admin
            </label>
            <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-500">
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              <span>{adminProfile?.email || '-'}</span>
            </div>
          </div>
        </div>

        {/* Keamanan Akun */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <KeyRound className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">
                  Keamanan &amp; Kata Sandi
                </h2>
                <p className="text-[11px] text-slate-400">
                  Kelola akses masuk panel administrator
                </p>
              </div>
            </div>

            <p className="text-slate-500 leading-relaxed">
              Untuk menjaga keamanan transaksi penyewa dan data kamar, pastikan kata sandi akun admin diganti secara berkala.
            </p>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={handleResetPassword}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-200 hover:border-primary text-primary font-semibold transition-colors cursor-pointer"
            >
              Kirim Tautan Ubah Kata Sandi ke Email
            </button>

            {resetSent && (
              <p className="text-[11px] font-semibold text-emerald-600 text-center">
                Tautan reset kata sandi telah dikirim ke {adminProfile?.email}.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Baris 2: Informasi Properti & Rekening Pembayaran */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Identitas Properti */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-primary flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">
                Informasi Properti Kontrakan
              </h2>
              <p className="text-[11px] text-slate-400">
                Detail lokasi &amp; jam kunjungan survei unit kamar
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Nama Properti
              </label>
              <input
                type="text"
                value={propertyName}
                onChange={(e) => setPropertyName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Jam Operasional Survei
              </label>
              <input
                type="text"
                value={surveyHours}
                onChange={(e) => setSurveyHours(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Alamat Lengkap Lokasi
            </label>
            <textarea
              rows={2}
              value={propertyAddress}
              onChange={(e) => setPropertyAddress(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Rekening Tujuan Transfer */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CreditCard className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">
                Rekening Penerimaan Sewa
              </h2>
              <p className="text-[11px] text-slate-400">
                Rekening tujuan pembayaran sewa kamar oleh penyewa
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Nama Bank
              </label>
              <select
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-primary"
              >
                <option value="Bank Mandiri">Bank Mandiri</option>
                <option value="Bank BCA">Bank BCA</option>
                <option value="Bank BRI">Bank BRI</option>
                <option value="Bank BNI">Bank BNI</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Nomor Rekening
              </label>
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Atas Nama Pemilik Rekening
            </label>
            <input
              type="text"
              value={accountHolder}
              onChange={(e) => setAccountHolder(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-primary"
            />
          </div>
        </div>
      </div>

      {/* Tombol Simpan Perubahan */}
      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
        {savedNotice && (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600">
            <CheckCircle2 className="w-4 h-4" />
            <span>Semua pengaturan berhasil disimpan!</span>
          </span>
        )}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white font-semibold shadow-sm shadow-blue-600/20 disabled:opacity-50 transition-colors cursor-pointer"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          <span>Simpan Pengaturan</span>
        </button>
      </div>
    </form>
  );
}