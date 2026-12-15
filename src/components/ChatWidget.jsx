import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  Headphones,
  Minus,
  X,
  Send,
  Paperclip,
  ChevronRight,
  Loader2,
  MessageSquare,
} from 'lucide-react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { subscribeRooms } from '../services/roomService';
import {
  askHindomAI,
  subscribeLiveChat,
  sendLiveChatMessage,
} from '../services/chatService';

const QUICK_QUESTIONS = [
  'Cek ketersediaan kamar',
  'Rekomendasi kamar terbaik',
  'Informasi harga sewa',
  'Pertanyaan lainnya',
];

export default function ChatWidget({ isOpen, onToggle }) {
  const [activeTab, setActiveTab] = useState('ai'); // 'ai' | 'live'
  const [liveRooms, setLiveRooms] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  // State AI Assistant
  const [aiMessages, setAiMessages] = useState([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Halo! Ada yang bisa saya bantu seputar kamar kos & kontrakan HINDOM di Pesisir Barat?',
    },
  ]);
  const [aiInput, setAiInput] = useState('');
  const [aiTyping, setAiTyping] = useState(false);

  // State Live Chat (Firestore)
  const [liveMessages, setLiveMessages] = useState([]);
  const [liveInput, setLiveInput] = useState('');
  const [sendingLive, setSendingLive] = useState(false);

  const messagesEndRef = useRef(null);

  // Dengarkan data kamar real-time agar AI selalu tahu stok terbaru
  useEffect(() => {
    const unsubRooms = subscribeRooms((rooms) => {
      setLiveRooms(rooms);
    });
    return () => unsubRooms();
  }, []);

  // Cek status login user untuk Live Chat
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const snap = await getDoc(doc(db, 'Users', user.uid));
        setCurrentUser({
          uid: user.uid,
          name: snap.exists()
            ? snap.data().name
            : user.displayName || user.email.split('@')[0],
          role: snap.exists() ? snap.data().role : 'guest',
        });
      } else {
        setCurrentUser(null);
      }
    });
    return () => unsubAuth();
  }, []);

  // Subscribe pesan Live Chat jika user sudah login
  useEffect(() => {
    if (!currentUser?.uid) {
      setLiveMessages([]);
      return;
    }
    const unsubChat = subscribeLiveChat(currentUser.uid, (msgs) => {
      setLiveMessages(msgs);
    });
    return () => unsubChat();
  }, [currentUser?.uid]);

  // Auto-scroll ke pesan terbaru
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [aiMessages, liveMessages, aiTyping, isOpen, activeTab]);

  const handleSendAI = async (customText) => {
    const textToSend = (customText ?? aiInput).trim();
    if (!textToSend || aiTyping) return;

    const userMsg = {
      id: Date.now().toString(),
      sender: 'user',
      text: textToSend,
    };

    const updatedHistory = [...aiMessages, userMsg];
    setAiMessages(updatedHistory);
    if (!customText) setAiInput('');
    setAiTyping(true);

    try {
      const reply = await askHindomAI(textToSend, updatedHistory, liveRooms);
      setAiMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-bot`,
          sender: 'bot',
          text: reply,
        },
      ]);
    } catch {
      setAiMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-err`,
          sender: 'bot',
          text: 'Maaf, koneksi ke server AI sedang sibuk. Silakan coba lagi atau gunakan tab Live Chat.',
        },
      ]);
    } finally {
      setAiTyping(false);
    }
  };

  const handleSendLive = async (e) => {
    e.preventDefault();
    if (!liveInput.trim() || !currentUser || sendingLive) return;

    const text = liveInput.trim();
    setLiveInput('');
    setSendingLive(true);

    try {
      await sendLiveChatMessage({
        userId: currentUser.uid,
        userName: currentUser.name,
        senderRole: currentUser.role === 'admin' ? 'admin' : 'guest',
        text,
      });
    } finally {
      setSendingLive(false);
    }
  };

  const todayTime = new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <>
      {/* JENDELA POP-UP CHAT */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 w-[350px] sm:w-[380px] bg-white rounded-2xl shadow-2xl border border-slate-200/90 overflow-hidden flex flex-col">
          {/* HEADER BIRU */}
          <div className="bg-primary text-white p-4 pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center font-bold text-base">
                  H
                </div>
                <div className="leading-tight">
                  <h3 className="font-bold text-sm">HINDOM</h3>
                  <p className="text-[11px] text-blue-100">Siap membantu Anda 24/7</p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={onToggle}
                  aria-label="Minimize chat"
                  className="p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onToggle}
                  aria-label="Tutup chat"
                  className="p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* TAB SWITCHER: AI Assistant vs Live Chat */}
            <div className="mt-3.5 grid grid-cols-2 gap-1.5 bg-blue-700/50 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setActiveTab('ai')}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === 'ai'
                    ? 'bg-white text-primary shadow-xs'
                    : 'text-blue-100 hover:text-white'
                }`}
              >
                <Bot className="w-3.5 h-3.5" />
                <span>AI Assistant</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('live')}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === 'live'
                    ? 'bg-white text-primary shadow-xs'
                    : 'text-blue-100 hover:text-white'
                }`}
              >
                <Headphones className="w-3.5 h-3.5" />
                <span>Live Chat</span>
              </button>
            </div>
          </div>

          {/* BODY AREA */}
          <div className="h-[340px] bg-slate-50/70 p-4 overflow-y-auto flex flex-col gap-3">
            <div className="self-center px-3 py-1 rounded-full bg-slate-200/70 text-[10px] font-medium text-slate-500">
              Hari ini, {todayTime} WIB
            </div>

            {activeTab === 'ai' ? (
              <>
                {aiMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-2.5 ${
                      msg.sender === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {msg.sender === 'bot' && (
                      <div className="w-7 h-7 rounded-full bg-primary-light text-primary flex items-center justify-center shrink-0 mt-0.5">
                        <Bot className="w-4 h-4" />
                      </div>
                    )}

                    <div
                      className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-line shadow-2xs ${
                        msg.sender === 'user'
                          ? 'bg-primary text-white rounded-br-xs'
                          : 'bg-white text-slate-700 border border-slate-100 rounded-bl-xs'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}

                {aiMessages.length === 1 && !aiTyping && (
                  <div className="mt-1 space-y-1.5 pl-9">
                    <p className="text-[11px] text-slate-400 font-medium mb-1">
                      Pilihan pertanyaan cepat:
                    </p>
                    {QUICK_QUESTIONS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => handleSendAI(q)}
                        className="w-full flex items-center justify-between px-3.5 py-2 bg-white hover:bg-blue-50/70 border border-slate-200/90 hover:border-primary/40 rounded-xl text-xs font-medium text-slate-700 transition-colors text-left cursor-pointer"
                      >
                        <span>{q}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      </button>
                    ))}
                  </div>
                )}

                {aiTyping && (
                  <div className="flex items-center gap-2 text-xs text-slate-400 pl-9">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                    <span>HINDOM AI sedang mengetik...</span>
                  </div>
                )}
              </>
            ) : !currentUser ? (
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
                  onClick={onToggle}
                  className="inline-block px-4 py-2 bg-primary text-white text-xs font-semibold rounded-xl"
                >
                  Masuk Sekarang
                </Link>
              </div>
            ) : (
              <>
                <div className="bg-blue-50/80 border border-blue-100 rounded-xl p-3 text-[11px] text-slate-600">
                  Terhubung langsung dengan <strong>Pengelola HINDOM (Ibu Tuti)</strong>. Pesan Anda akan dibalas secepatnya.
                </div>

                {liveMessages.length === 0 ? (
                  <p className="text-center text-[11px] text-slate-400 my-auto">
                    Belum ada pesan. Kirim pesan pertama Anda ke pengelola.
                  </p>
                ) : (
                  liveMessages.map((msg) => {
                    const isMe = msg.senderRole !== 'admin';
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${
                          isMe ? 'items-end' : 'items-start'
                        }`}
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
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* FOOTER INPUT */}
          <div className="bg-white border-t border-slate-100 p-3">
            {activeTab === 'ai' ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendAI();
                }}
                className="flex items-center gap-2"
              >
                <button
                  type="button"
                  title="Lampirkan file"
                  className="p-2 text-slate-400 hover:text-slate-600"
                >
                  <Paperclip className="w-4 h-4" />
                </button>
                <input
                  type="text"
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  placeholder="Ketik pesan Anda..."
                  className="flex-1 text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:bg-white focus:border-primary"
                />
                <button
                  type="submit"
                  disabled={!aiInput.trim() || aiTyping}
                  className="w-9 h-9 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-50 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleSendLive} className="flex items-center gap-2">
                <input
                  type="text"
                  disabled={!currentUser}
                  value={liveInput}
                  onChange={(e) => setLiveInput(e.target.value)}
                  placeholder={
                    currentUser
                      ? 'Tulis pesan untuk pengelola...'
                      : 'Login untuk mengirim pesan...'
                  }
                  className="flex-1 text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:bg-white focus:border-primary disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={!currentUser || !liveInput.trim() || sendingLive}
                  className="w-9 h-9 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-50 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            )}

            <p className="text-center text-[10px] text-slate-400 mt-2">
              ⚡ Powered by <span className="font-semibold text-slate-500">Gemini AI / HINDOM Assistant</span>
            </p>
          </div>
        </div>
      )}

      {/* TOMBOL FLOATING POJOK KANAN BAWAH */}
      <button
        type="button"
        onClick={onToggle}
        aria-label="Buka Widget Komunikasi HINDOM"
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-2xl bg-primary hover:bg-primary-hover text-white shadow-lg shadow-blue-600/30 flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer"
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
      </button>
    </>
  );
}