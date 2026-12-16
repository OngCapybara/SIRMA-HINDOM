import { Link } from 'react-router-dom';

export default function AdminFooter() {
  return (
    <footer className="bg-white border-t border-slate-200/80 py-4 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5 text-slate-400">
          <span className="font-extrabold text-primary text-sm tracking-tight">
            HINDOM
          </span>
          <span>|</span>
          <span>
            © 2026 HINDOM Pesisir Barat, Lampung. Hak Cipta Dilindungi.
          </span>
        </div>

        <nav className="flex flex-wrap items-center justify-center gap-5 font-medium text-slate-600">
          <Link to="/" className="hover:text-primary transition-colors">
            Beranda
          </Link>
          <Link to="/katalog" className="hover:text-primary transition-colors">
            Katalog Kamar
          </Link>
          <Link to="/" className="hover:text-primary transition-colors">
            Syarat &amp; Ketentuan
          </Link>
          <Link to="/" className="hover:text-primary transition-colors">
            Kebijakan Privasi
          </Link>
          <Link
            to="/admin/obrolan"
            className="hover:text-primary transition-colors"
          >
            Kontak Pengelola
          </Link>
        </nav>
      </div>
    </footer>
  );
}