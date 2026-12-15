import { MessageSquare } from 'lucide-react';

export default function FloatingChatBtn({ onClick }) {
  return (
    <button
      onClick={onClick}
      aria-label="Buka Chat & Asisten AI"
      className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-primary hover:bg-primary-hover text-white shadow-lg shadow-blue-500/30 flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
    >
      <MessageSquare className="w-6 h-6 fill-current" />
      {/* Indikator Status Online */}
      <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full"></span>
    </button>
  );
}