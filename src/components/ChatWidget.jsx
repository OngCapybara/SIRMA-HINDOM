import { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Headphones,
  Minus,
  X,
  Send,
  Paperclip,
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
import AiChatTab from './chat/AiChatTab';
import LiveChatTab from './chat/LiveChatTab';

export default function ChatWidget({ isOpen, onToggle }) {
  const [activeTab, setActiveTab] = useState('ai'); // 'ai' | 'live'
  const [liveRooms, setLiveRooms] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  const [sessionTime] = useState(() =>
    new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    })
  );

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
  const msgCounterRef = useRef(0);

  const generateMsgId = (prefix) => {
    msgCounterRef.current += 1;
    return `${prefix}-${msgCounterRef.current}`;
  };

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
        setLiveMessages([]);
      }
    });
    return () => unsubAuth();
  }, []);

  // Subscribe pesan Live Chat jika user sudah login
  useEffect(() => {
    if (!currentUser?.uid) return;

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
      id: generateMsgId('user'),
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
          id: generateMsgId('bot'),
          sender: 'bot',
          text: reply,
        },
      ]);
    } catch {
      setAiMessages((prev) => [
        ...prev,
        {
          id: generateMsgId('err'),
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
              Hari ini, {sessionTime} WIB
            </div>

            {activeTab === 'ai' ? (
              <AiChatTab
                messages={aiMessages}
                isTyping={aiTyping}
                onSendQuickQuestion={handleSendAI}
              />
            ) : (
              <LiveChatTab
                currentUser={currentUser}
                messages={liveMessages}
                onCloseWidget={onToggle}
              />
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
              ⚡ Powered by{' '}
              <span className="font-semibold text-slate-500">
                Gemini AI / HINDOM Assistant
              </span>
            </p>
          </div>
        </div>
      )}

      {/* TOMBOL FLOATING POJOK KANAN BAWAH */}
      <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 group">
        {!isOpen && (
          <div className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900/90 text-white text-xs font-medium shadow-lg opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 pointer-events-none">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>Tanya AI / Pengelola</span>
          </div>
        )}

        <button
          type="button"
          onClick={onToggle}
          aria-label="Buka Widget Komunikasi HINDOM"
          className={`relative w-14 h-14 rounded-2xl bg-gradient-to-tr from-primary to-blue-500 hover:from-primary-hover hover:to-blue-600 text-white shadow-xl shadow-blue-600/35 flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer ${
            !isOpen ? 'animate-float' : ''
          }`}
        >
          {/* Titik Hijau Online */}
          {!isOpen && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 ring-2 ring-white" />
            </span>
          )}

          {isOpen ? (
            <X className="w-6 h-6 transition-transform duration-200 rotate-90" />
          ) : (
            <MessageSquare className="w-6 h-6" />
          )}
        </button>
      </div>
    </>
  );
}