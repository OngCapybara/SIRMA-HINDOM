import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  MapPin,
  DoorOpen,
  ShieldCheck,
  Bot,
  Star,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { registerWithEmail } from '../services/authService';

export default function RegisterPage() {
  const navigate = useNavigate();

  // State Input Form
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);

  // State UI
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim() || !email.trim() || !phoneNumber.trim() || !password) {
      setErrorMsg('Harap lengkapi seluruh kolom pendaftaran.');
      return;
    }

    if (password.length < 8) {
      setErrorMsg('Password minimal harus 8 karakter.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Konfirmasi password tidak cocok.');
      return;
    }

    if (!agreeTerms) {
      setErrorMsg('Anda harus menyetujui Syarat & Ketentuan serta Kebijakan Privasi.');
      return;
    }

    try {
      setLoading(true);
      await registerWithEmail({
        name: name.trim(),
        email: email.trim(),
        phone_number: phoneNumber.trim(),
        password,
      });

      navigate('/katalog');
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        setErrorMsg('Email ini sudah terdaftar. Silakan masuk melalui halaman Login.');
      } else if (err.code === 'auth/invalid-email') {
        setErrorMsg('Format alamat email tidak valid.');
      } else {
        setErrorMsg('Terjadi kesalahan saat mendaftarkan akun. Coba lagi.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-white">
      {/* PANEL KIRI: FORM REGISTER */}
      <div className="lg:col-span-6 flex flex-col justify-between px-6 sm:px-12 lg:px-16 py-7 bg-white">
        {/* Header Bar */}
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="inline-flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white font-bold text-xl shadow-sm">
              H
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-bold text-primary text-lg tracking-tight">HINDOM</span>
              <span className="text-[11px] text-slate-400 font-medium">
                Pesisir Barat Management
              </span>
            </div>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>

        {/* Form Container */}
        <div className="w-full max-w-md mx-auto my-6">
          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Buat Akun Baru
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Daftar sekarang dan nikmati kemudahan sewa kamar secara online.
            </p>
          </div>

          {/* Alert Error */}
          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Nama Lengkap */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Lengkap
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Masukkan nama lengkap Anda"
                  className="w-full pl-10 pr-4 py-2.5 text-sm text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary placeholder:text-slate-400"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full pl-10 pr-4 py-2.5 text-sm text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary placeholder:text-slate-400"
                />
              </div>
            </div>

            {/* Nomor WhatsApp */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nomor WhatsApp
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="08xxxxxxxxxx"
                  className="w-full pl-10 pr-4 py-2.5 text-sm text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary placeholder:text-slate-400"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  className="w-full pl-10 pr-10 py-2.5 text-sm text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Konfirmasi Password */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Konfirmasi Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi password Anda"
                  className="w-full pl-10 pr-10 py-2.5 text-sm text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Checkbox Syarat & Ketentuan */}
            <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="w-4 h-4 mt-0.5 rounded border-slate-300 text-primary focus:ring-primary"
              />
              <span className="text-[11px] text-slate-500 leading-normal">
                Saya menyetujui{' '}
                <Link to="/syarat-ketentuan" className="text-primary font-medium hover:underline">
                  Syarat & Ketentuan
                </Link>{' '}
                serta{' '}
                <Link to="/kebijakan-privasi" className="text-primary font-medium hover:underline">
                  Kebijakan Privasi
                </Link>{' '}
                HINDOM Pesisir Barat.
              </span>
            </label>

            {/* Tombol Daftar */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary-hover disabled:opacity-60 text-white font-semibold text-sm py-3 rounded-xl shadow-sm shadow-blue-600/20 transition-all flex items-center justify-center gap-2 mt-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Mendaftarkan Akun...</span>
                </>
              ) : (
                <>
                  <span>Daftar</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Tautan Login */}
          <p className="mt-5 text-center text-xs text-slate-600">
            Sudah punya akun?{' '}
            <Link to="/login" className="text-primary font-semibold hover:underline">
              Masuk di sini
            </Link>
          </p>
        </div>

        {/* Footer Bawah */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
          <span>© 2026 HINDOM Pesisir Barat, Lampung. Hak Cipta Dilindungi.</span>
          <div className="flex items-center gap-3">
            <Link to="/kontak" className="hover:text-slate-600">
              Bantuan
            </Link>
            <span>•</span>
            <Link to="/kontak" className="hover:text-slate-600">
              Kontak Pengelola
            </Link>
          </div>
        </div>
      </div>

      {/* PANEL KANAN: INFO PLATFORM & KEUNGGULAN */}
      <div className="hidden lg:flex lg:col-span-6 bg-gradient-to-br from-blue-50 via-indigo-50/70 to-blue-100/60 p-12 xl:p-16 flex-col justify-between relative overflow-hidden">
        <div className="max-w-lg mx-auto w-full my-auto">
          {/* Badge Lokasi */}
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-primary text-xs font-semibold shadow-2xs border border-blue-100 mb-6">
            <MapPin className="w-3.5 h-3.5" />
            <span>Pesisir Barat, Lampung</span>
          </div>

          {/* Judul Utama */}
          <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Kontrakan Nyaman,{' '}
            <span className="text-primary block">untuk hidup yang lebih baik</span>
          </h2>

          <p className="mt-3.5 text-sm text-slate-500 leading-relaxed">
            Platform manajemen dan sewa kamar modern terintegrasi pertama di Krui dan
            Pesisir Barat.
          </p>

          {/* 3 Kartu Fitur */}
          <div className="mt-8 space-y-4">
            {/* Kartu 1 */}
            <div className="bg-white/90 backdrop-blur rounded-2xl p-5 border border-white shadow-sm flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-primary-light text-primary flex items-center justify-center shrink-0">
                <DoorOpen className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    Cek Ketersediaan Kamar Real-Time
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                    Live
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                  Lihat status unit kosong, fasilitas lengkap, dan foto kamar asli tanpa
                  harus datang langsung ke lokasi.
                </p>
              </div>
            </div>

            {/* Kartu 2 */}
            <div className="bg-white/90 backdrop-blur rounded-2xl p-5 border border-white shadow-sm flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-primary-light text-primary flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Transaksi Aman dan Terpercaya
                </h3>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                  Upload bukti transfer langsung, verifikasi cepat oleh pemilik, serta
                  pencatatan tagihan dan riwayat sewa otomatis.
                </p>
              </div>
            </div>

            {/* Kartu 3 */}
            <div className="bg-white/90 backdrop-blur rounded-2xl p-5 border border-white shadow-sm flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-primary-light text-primary flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Live Chat & AI Bot 24/7
                </h3>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                  Tanyakan rekomendasi kamar, jadwal survei, dan perpanjangan sewa kapan
                  pun secara instan bersama bot atau pengelola.
                </p>
              </div>
            </div>
          </div>

          {/* Bar Bukti Sosial Bawah */}
          <div className="mt-8 pt-6 border-t border-blue-200/60 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                <span className="w-7 h-7 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-blue-50">
                  N
                </span>
                <span className="w-7 h-7 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-blue-50">
                  O
                </span>
                <span className="w-7 h-7 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-blue-50">
                  Z
                </span>
              </div>
              <p className="text-xs text-slate-600">
                <strong className="text-slate-900">120+ Penyewa Aktif</strong> di kawasan
                Krui & Biha
              </p>
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <strong className="text-slate-900">4.9 / 5.0</strong>
              <span className="text-slate-500">Kepuasan</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}