import { Link } from 'react-router-dom';
import { Headphones } from 'lucide-react';

export default function LiveChatTab({ currentUser, messages, onCloseWidget }) {
  if (!currentUser) {
    return (
      <div className="my-auto text-center px-4">
        <div className="w-11 h-11 rounded-full bg-primary-light text-primary flex items-center justify-center mx-auto mb-3">
          <Headphones className="w-5 h-5" />
        </div>
        <h4 className="text-xs font-bold text-slate-900">
          Masuk untuk Live Chat dengan Pengelola
        </h4>
        <p className="text-[11px] text-slate-500 mt-1 mb-4">
          Silakan login terlebih dahulu agar riwayat pesan Anda dengan Ibu Tuti tersimpan.
        </p>
        <Link
          to="/login"
          onClick={onCloseWidget}
          className="inline-block px-4 py-2 bg-primary text-white text-xs font-semibold rounded-xl"
        >
          Masuk Sekarang
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="bg-blue-50/80 border border-blue-100 rounded-xl p-3 text-[11px] text-slate-600">
        Terhubung langsung dengan <strong>Pengelola HINDOM (Ibu Tuti)</strong>. Pesan Anda akan dibalas secepatnya.
      </div>

      {messages.length === 0 ? (
        <p className="text-center text-[11px] text-slate-400 my-auto">
          Belum ada pesan. Kirim pesan pertama Anda ke pengelola.
        </p>
      ) : (
        messages.map((msg) => {
          const isMe = msg.senderRole !== 'admin';
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
            >
              <span className="text-[10px] text-slate-400 mb-0.5 px-1">
                {isMe ? 'Anda' : 'Admin HINDOM'}
              </span>
              <div
                className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed shadow-2xs ${
                  isMe
                    ? 'bg-primary text-white rounded-br-xs'
                    : 'bg-white text-slate-700 border border-slate-100 rounded-bl-xs'
                }`}
              >
                {msg.text}
              </div>
            </div>
          );
        })
      )}
    </>
  );
}