import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-100 py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Kiri: Brand & Copyright */}
        <div className="flex flex-col items-center md:items-start gap-1">
          <div className="flex items-baseline gap-2">
            <span className="font-bold text-primary text-base">HINDOM</span>
            <span className="text-xs text-slate-400">Pesisir Barat Management</span>
          </div>
          <p className="text-xs text-slate-500">
            © 2026 HINDOM Pesisir Barat, Lampung. Hak Cipta Dilindungi.
          </p>
        </div>

        {/* Kanan: Tautan Cepat */}
        <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-slate-600">
          <Link to="/" className="text-primary font-semibold">
            Beranda
          </Link>
          <Link to="/katalog" className="hover:text-primary transition-colors">
            Katalog Kamar
          </Link>
          <Link to="/syarat-ketentuan" className="hover:text-primary transition-colors">
            Syarat & Ketentuan
          </Link>
          <Link to="/kebijakan-privasi" className="hover:text-primary transition-colors">
            Kebijakan Privasi
          </Link>
          <Link to="/kontak" className="hover:text-primary transition-colors">
            Kontak Pengelola
          </Link>
        </div>
      </div>
    </footer>
  );
}