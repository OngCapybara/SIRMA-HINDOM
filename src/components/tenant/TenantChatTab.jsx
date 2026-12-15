import { useState } from 'react';
import { Send } from 'lucide-react';
import { sendLiveChatMessage } from '../../services/chatService';

export default function TenantChatTab({ userProfile, messages }) {
  const [chatInput, setChatInput] = useState('');
  const [sending, setSending] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!chatInput.trim() || !userProfile || sending) return;

    const text = chatInput.trim();
    setChatInput('');
    setSending(true);
    try {
      await sendLiveChatMessage({
        userId: userProfile.uid,
        userName: userProfile.name,
        senderRole: 'guest',
        text,
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-2xs flex flex-col h-[470px]">
      <div className="pb-3 border-b border-slate-100">
        <h2 className="text-sm font-extrabold text-slate-900">
          Pusat Obrolan dengan Pengelola (Ibu Tuti)
        </h2>
        <p className="text-[11px] text-slate-500">
          Tanyakan konfirmasi pembayaran, jadwal check-in, atau kendala fasilitas kamar.
        </p>
      </div>

      <div className="flex-1 overflow-y-auto py-4 space-y-3">
        {messages.length === 0 ? (
          <p className="text-center text-xs text-slate-400 my-auto pt-12">
            Belum ada riwayat obrolan. Kirim pesan pertama Anda di bawah.
          </p>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderRole !== 'admin';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <span className="text-[10px] text-slate-400 mb-0.5">
                  {isMe ? 'Anda' : 'Pengelola HINDOM'}
                </span>
                <div
                  className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-xs ${
                    isMe
                      ? 'bg-primary text-white rounded-br-xs'
                      : 'bg-slate-100 text-slate-800 rounded-bl-xs'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })
        )}
      </div>

      <form
        onSubmit={handleSend}
        className="pt-3 border-t border-slate-100 flex items-center gap-2"
      >
        <input
          type="text"
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          placeholder="Tulis pesan untuk pengelola HINDOM..."
          className="flex-1 text-xs bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:bg-white focus:border-primary"
        />
        <button
          type="submit"
          disabled={!chatInput.trim() || sending}
          className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Kirim</span>
        </button>
      </form>
    </div>
  );
}