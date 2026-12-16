import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Send, Eye, Building2, Zap, CheckCheck, MessageSquare } from 'lucide-react';
import { formatRupiah } from '../../utils/formatters';

export default function ChatConversationPane({
  selectedChat,
  messages,
  relatedRoom,
  onSendMessage,
}) {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!selectedChat) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-slate-50/40">
        <div className="w-14 h-14 rounded-2xl bg-blue-50 text-primary flex items-center justify-center mb-3">
          <MessageSquare className="w-7 h-7" />
        </div>
        <h3 className="text-sm font-extrabold text-slate-900">
          Pilih Percakapan Penyewa
        </h3>
        <p className="text-xs text-slate-400 max-w-xs mt-1">
          Klik salah satu nama penyewa di daftar sebelah kiri untuk membalas pertanyaan atau mengirim detail pembayaran.
        </p>
      </div>
    );
  }

  const displayName =
    selectedChat.userName || selectedChat.guestName || 'Calon Penyewa';

  const quickReplies = [
    {
      label: '+ Kirim Detail Rekening Bank',
      content:
        'Untuk pembayaran sewa kamar HINDOM, silakan transfer ke Rekening Bank Mandiri a.n. Ibu Tuti (114-00-1234567-8), lalu unggah bukti transfer di menu Status Sewa ya.',
    },
    {
      label: '+ Konfirmasi Kamar Tersedia',
      content:
        'Halo! Unit kamar yang ditanyakan saat ini masih tersedia dan siap huni. Silakan langsung ajukan sewa lewat Katalog Kamar agar unit langsung kami kunci untuk Anda.',
    },
    {
      label: '+ Jadwalkan Survei Lokasi',
      content:
        'Silakan datang langsung untuk survei lokasi kontrakan HINDOM di Pesisir Barat kapan saja pukul 08.00 – 17.00 WIB. Kabari saya 30 menit sebelumnya ya.',
    },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim() || sending) return;

    setSending(true);
    try {
      await onSendMessage(text);
      setText('');
    } finally {
      setSending(false);
    }
  };

  const formatMessageTime = (ts) => {
    if (!ts?.toDate) return '';
    return ts.toDate().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    }) + ' WIB';
  };

  return (
    <div className="flex-1 flex flex-col bg-white min-w-0">
      {/* Header Chat Penyewa */}
      <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary text-white font-bold text-xs flex items-center justify-center uppercase">
            {displayName.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-extrabold text-slate-900">
                {displayName}
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-primary text-[10px] font-bold">
                {selectedChat.isActiveTenant ? 'Penyewa Aktif' : 'Calon Penyewa'}
              </span>
            </div>
            <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">
              ● Terhubung ke Live Chat HINDOM
            </p>
          </div>
        </div>

        <Link
          to="/admin/kamar"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-primary text-primary text-xs font-semibold transition-colors"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Lihat Daftar Kamar</span>
        </Link>
      </div>

      {/* Strip Info Kamar Terkait (Jika Ada) */}
      {relatedRoom && (
        <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2.5">
            <Building2 className="w-4 h-4 text-primary" />
            <span className="font-extrabold text-slate-900">
              Unit Kamar {relatedRoom.room_number}:
            </span>
            <span className="font-bold text-slate-700">
              Rp {formatRupiah(relatedRoom.price?.monthly)} /bulan
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                relatedRoom.status === 'terisi'
                  ? 'bg-rose-50 text-rose-600'
                  : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              {relatedRoom.status === 'terisi' ? 'Terisi' : 'Tersedia'}
            </span>
          </div>

          <Link
            to="/admin/kamar"
            className="text-[11px] font-bold text-primary hover:underline"
          >
            Detail Inventaris →
          </Link>
        </div>
      )}

      {/* Area Gelembung Pesan */}
      <div className="flex-1 p-5 space-y-4 overflow-y-auto bg-slate-50/40 max-h-[380px] lg:max-h-[calc(100vh-25rem)]">
        {messages.length === 0 ? (
          <p className="text-center text-xs text-slate-400 py-10">
            Belum ada riwayat pesan pada percakapan ini.
          </p>
        ) : (
          messages.map((msg) => {
            const isAdmin = msg.senderRole === 'admin';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  isAdmin ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[80%] sm:max-w-md px-4 py-3 rounded-2xl text-xs leading-relaxed shadow-2xs ${
                    isAdmin
                      ? 'bg-primary text-white rounded-br-sm'
                      : 'bg-white border border-slate-200/80 text-slate-800 rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>
                <span className="mt-1 inline-flex items-center gap-1 text-[10px] text-slate-400">
                  <span>{formatMessageTime(msg.created_at)}</span>
                  {isAdmin && <CheckCheck className="w-3 h-3 text-primary" />}
                </span>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Balas Cepat + Input Pesan */}
      <div className="p-4 border-t border-slate-100 bg-white space-y-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 shrink-0">
            <Zap className="w-3.5 h-3.5 text-amber-500" />
            <span>Balas Cepat:</span>
          </span>
          {quickReplies.map((qr) => (
            <button
              key={qr.label}
              type="button"
              onClick={() => setText(qr.content)}
              className="px-3 py-1 rounded-full border border-slate-200 hover:border-primary bg-slate-50 hover:bg-blue-50 text-[11px] font-semibold text-slate-700 hover:text-primary whitespace-nowrap transition-colors cursor-pointer"
            >
              {qr.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2.5">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`Balas pesan ke ${displayName}...`}
            className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:bg-white focus:border-primary"
          />
          <button
            type="submit"
            disabled={!text.trim() || sending}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-50 text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <span>Kirim</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}