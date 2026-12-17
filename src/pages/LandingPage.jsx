import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  ArrowRight,
  DoorOpen,
  ClipboardCheck,
  ShieldCheck,
  Headset,
} from 'lucide-react';
import { subscribeGeneralSettings } from '../services/settingsService';
import LocationSection from '../components/LocationSection';

const features = [
  {
    icon: DoorOpen,
    title: 'Info Kamar Real-Time',
    description:
      'Status ketersediaan dan foto kondisi kamar terupdate langsung oleh pengelola.',
  },
  {
    icon: ClipboardCheck,
    title: 'Proses Sewa Mudah',
    description:
      'Pilih durasi sewa, ajukan booking, dan dapatkan konfirmasi instan tanpa ribet.',
  },
  {
    icon: ShieldCheck,
    title: 'Pembayaran Aman',
    description:
      'Unggah bukti transfer rekening resmi dan pantau verifikasi langsung di akun Anda.',
  },
  {
    icon: Headset,
    title: 'Layanan Chat 24/7',
    description:
      'Bantuan cepat konsultasi kamar lewat asisten AI atau admin pengelola.',
  },
];

export default function LandingPage() {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    const unsub = subscribeGeneralSettings(setSettings);
    return () => unsub();
  }, []);

  return (
    <div className="relative flex-1 flex flex-col justify-between overflow-hidden bg-gradient-to-b from-slate-50/70 via-white to-blue-50/60">
      {/* Dekorasi Gelombang Halus di Latar Belakang */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-blue-100/50 via-transparent to-transparent"
      />

      {/* Hero Section */}
      <section className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-14 text-center">
        {/* Badge Lokasi */}
        <a
          href="#lokasi"
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-light border border-blue-100 hover:border-primary/40 text-primary text-xs font-semibold mb-8 transition-colors"
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>Pesisir Barat, Lampung</span>
        </a>

        {/* Judul Utama */}
        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight max-w-3xl mx-auto">
          Sewa Kamar Kontrakan Kini Lebih Mudah &amp;{' '}
          <span className="text-primary">Real-Time</span>
        </h1>

        {/* Subjudul */}
        <p className="mt-5 text-sm sm:text-base text-slate-500 max-w-xl mx-auto leading-relaxed">
          Cek ketersediaan kamar, lakukan pemesanan, dan kelola sewa tanpa perlu survei fisik.
          Semua bisa dari sini!
        </p>

        {/* Tombol CTA */}
        <div className="mt-9">
          <Link
            to="/katalog"
            className="inline-flex items-center gap-2.5 bg-primary hover:bg-primary-hover text-white font-semibold text-sm px-7 py-3.5 rounded-xl shadow-md shadow-blue-600/20 transition-all hover:-translate-y-0.5"
          >
            <span>Lihat Katalog Kamar</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* 4 Kartu Keunggulan */}
      <section className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((item, idx) => {
            const IconComponent = item.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl p-7 border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex flex-col items-center text-center"
              >
                <div className="w-12 h-12 rounded-full bg-primary-light text-primary flex items-center justify-center mb-5">
                  <IconComponent className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-slate-900 mb-2.5">
                  {item.title}
                </h2>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section Lokasi & Peta Interaktif */}
      <div className="relative z-10 w-full">
        <LocationSection settings={settings} />
      </div>
    </div>
  );
}