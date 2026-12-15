import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  MapPin,
  Zap,
  ShieldCheck,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import {
  loginWithEmail,
  loginWithGoogle,
  resetUserPassword,
} from '../services/authService';

export default function LoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const handleRedirectByRole = (profile) => {
    if (profile?.role === 'admin') {
      navigate('/admin/dashboard');
    } else {
      navigate('/katalog');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    if (!email.trim() || !password) {
      setErrorMsg('Harap isi email dan password Anda.');
      return;
    }

    try {
      setLoading(true);
      const { profile } = await loginWithEmail(email.trim(), password, rememberMe);
      handleRedirectByRole(profile);
    } catch (err) {
      if (
        err.code === 'auth/invalid-credential' ||
        err.code === 'auth/user-not-found' ||
        err.code === 'auth/wrong-password'
      ) {
        setErrorMsg('Email atau password tidak sesuai.');
      } else if (err.code === 'auth/too-many-requests') {
        setErrorMsg('Terlalu banyak percobaan login. Silakan coba beberapa saat lagi.');
      } else {
        setErrorMsg('Gagal masuk ke akun. Periksa koneksi internet Anda.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setInfoMsg('');
    try {
      setGoogleLoading(true);
      const { profile } = await loginWithGoogle();
      handleRedirectByRole(profile);
    } catch (err) {
      if (err.code !== 'auth/popup-closed-by-user') {
        setErrorMsg('Gagal masuk menggunakan Google. Pastikan pop-up browser diizinkan.');
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setErrorMsg('');
    setInfoMsg('');
    if (!email.trim()) {
      setErrorMsg('Masukkan alamat email Anda terlebih dahulu untuk reset password.');
      return;
    }
    try {
      await resetUserPassword(email.trim());
      setInfoMsg(`Link reset password telah dikirim ke ${email.trim()}.`);
    } catch {
      setErrorMsg('Gagal mengirim email reset password. Pastikan email terdaftar.');
    }
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-white">
      {/* PANEL KIRI: FORM LOGIN */}
      <div className="lg:col-span-5 flex flex-col justify-between px-6 sm:px-12 lg:px-14 py-8 bg-white">
        {/* Header Logo */}
        <div>
          <Link to="/" className="inline-flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white font-bold text-xl shadow-sm">
              H
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-bold text-primary text-lg tracking-tight">HINDOM</span>
              <span className="text-[11px] text-slate-400 font-medium">
                Sewa Kamar, Lebih Mudah Lebih Real-Time
              </span>
            </div>
          </Link>
        </div>

        {/* Konten Form Utama */}
        <div className="w-full max-w-md mx-auto my-auto py-8">
          <div className="mb-7">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Masuk ke Akun Anda
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Silakan login untuk melanjutkan ke sistem HINDOM.
            </p>
          </div>

          {/* Alert Error / Info */}
          {errorMsg && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}
          {infoMsg && (
            <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{infoMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Input Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email atau Username
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full pl-10 pr-4 py-2.5 text-sm text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-slate-400"
                />
              </div>
            </div>

            {/* Input Password */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 text-sm text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Tampilkan atau sembunyikan password"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Ingat Saya & Lupa Password */}
            <div className="flex items-center justify-between pt-1">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary"
                />
                <span className="text-xs text-slate-600">Ingat saya</span>
              </label>

              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-xs font-semibold text-primary hover:underline"
              >
                Lupa password?
              </button>
            </div>

            {/* Tombol Masuk */}
            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full bg-primary hover:bg-primary-hover disabled:opacity-60 text-white font-semibold text-sm py-3 rounded-xl shadow-sm shadow-blue-600/20 transition-all flex items-center justify-center gap-2 mt-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memproses...</span>
                </>
              ) : (
                <span>Masuk</span>
              )}
            </button>
          </form>

          {/* Pemisah ATAU */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200"></div>
            </div>
            <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
              <span className="bg-white px-3 text-slate-400 font-medium">ATAU</span>
            </div>
          </div>

          {/* Tombol Masuk dengan Google */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading || googleLoading}
            className="w-full bg-white hover:bg-slate-50 disabled:opacity-60 text-slate-700 font-semibold text-sm py-2.5 px-4 border border-slate-200 rounded-xl shadow-2xs transition-all flex items-center justify-center gap-2.5 cursor-pointer"
          >
            {googleLoading ? (
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
            )}
            <span>Masuk dengan Google</span>
          </button>

          {/* Tautan Register */}
          <p className="mt-7 text-center text-xs text-slate-600">
            Belum punya akun?{' '}
            <Link to="/register" className="text-primary font-semibold hover:underline">
              Register di sini
            </Link>
          </p>
        </div>

        {/* Footer Bawah Panel Kiri */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
          <span>© 2026 HINDOM Pesisir Barat</span>
          <div className="flex items-center gap-4">
            <Link to="/kebijakan-privasi" className="hover:text-slate-600">
              Privasi
            </Link>
            <Link to="/kontak" className="hover:text-slate-600">
              Bantuan
            </Link>
          </div>
        </div>
      </div>

      {/* PANEL KANAN: VISUAL PESISIR BARAT */}
      <div className="hidden lg:flex lg:col-span-7 relative overflow-hidden bg-slate-900">
        {/* Background Foto Pantai Senja */}
        <img
          src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=80"
          alt="Pantai Pesisir Barat Lampung"
          className="absolute inset-0 w-full h-full object-cover object-center scale-105"
        />

        {/* Overlay Gradasi Gelap agar Teks Kontras & Mudah Dibaca */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/40 to-slate-900/20" />

        {/* Konten Overlay */}
        <div className="relative z-10 w-full flex flex-col justify-between p-12">
          {/* Pojok Kanan Atas: Status Pill */}
          <div className="flex justify-end">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white text-xs font-medium shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Sistem Resmi Pengelolaan Kos & Kontrakan</span>
            </div>
          </div>

          {/* Bagian Bawah: Tagline & 2 Kartu Keunggulan */}
          <div className="max-w-xl">
            {/* Badge Lokasi */}
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-slate-800 text-xs font-semibold shadow-sm mb-5">
              <MapPin className="w-3.5 h-3.5 text-primary" />
              <span>Pesisir Barat, Lampung</span>
            </div>

            {/* Headline */}
            <h2 className="text-4xl xl:text-[42px] font-extrabold leading-tight tracking-tight">
              <span className="text-emerald-400 block">Kontrakan nyaman,</span>
              <span className="text-white block">untuk hidup yang lebih baik.</span>
            </h2>

            {/* Deskripsi */}
            <p className="mt-4 text-sm text-slate-200/90 leading-relaxed max-w-md">
              Pengecekan kamar real-time, transaksi terpercaya, dan pantau status sewa
              langsung dari genggaman.
            </p>

            {/* 2 Kartu Glassmorphism Bawah */}
            <div className="mt-8 grid grid-cols-2 gap-4 max-w-lg">
              <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 text-white">
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                  <Zap className="w-5 h-5 text-emerald-300" />
                </div>
                <div>
                  <p className="text-xs font-bold">Live Availability</p>
                  <p className="text-[11px] text-slate-200/80">Kamar up-to-date</p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 text-white">
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5 text-emerald-300" />
                </div>
                <div>
                  <p className="text-xs font-bold">Terverifikasi</p>
                  <p className="text-[11px] text-slate-200/80">Langsung ke pemilik</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}