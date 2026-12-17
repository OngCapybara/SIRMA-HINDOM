import { MapPin, Navigation, Clock, ExternalLink } from 'lucide-react';

export default function LocationSection({ settings }) {
  const address =
    settings?.propertyAddress ||
    'Tj. Setia, Kec. Pesisir Sel., Kabupaten Pesisir Barat, Lampung 34875';
  const surveyHours = settings?.surveyHours || '08.00 – 17.00 WIB';
  const mapsLink = 'https://maps.app.goo.gl/G7ASvGJq8kLu2qHB7';

  return (
    <section id="lokasi" className="py-16 bg-white border-t border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Info Lokasi */}
          <div className="lg:col-span-5 space-y-5">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-primary text-xs font-bold mb-3">
                <MapPin className="w-3.5 h-3.5" />
                Lokasi Strategis
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Temukan HINDOM dengan Mudah
              </h2>
              <p className="mt-2 text-sm text-slate-500 leading-relaxed">
                Berlokasi nyaman di kawasan Tanjung Setia, Pesisir Barat—mudah dijangkau untuk survei langsung maupun akses harian Anda.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-3 text-xs">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-slate-900">Alamat Lengkap</p>
                  <p className="text-slate-600 mt-0.5 leading-relaxed">
                    {address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-2 border-t border-slate-200/70">
                <Clock className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-slate-900">Jam Survei Lokasi</p>
                  <p className="text-slate-600 mt-0.5">{surveyHours}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={mapsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold shadow-sm shadow-blue-600/20 transition-colors"
              >
                <Navigation className="w-4 h-4" />
                <span>Buka di Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80" />
              </a>
            </div>
          </div>

          {/* Embed Peta */}
          <div className="lg:col-span-7">
            <div className="w-full h-[340px] sm:h-[380px] rounded-3xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100">
              <iframe
                title="Lokasi HINDOM Tanjung Setia"
                src="https://www.google.com/maps?q=H+I+N+D+O+M,+Tj.+Setia,+Kec.+Pesisir+Sel.,+Kabupaten+Pesisir+Barat,+Lampung+34875&output=embed"
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}