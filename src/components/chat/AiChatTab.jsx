import { Bot, ChevronRight, Loader2 } from 'lucide-react';

const QUICK_QUESTIONS = [
  'Cek ketersediaan kamar',
  'Rekomendasi kamar terbaik',
  'Informasi harga sewa',
  'Pertanyaan lainnya',
];

// Ubah markdown sederhana (**bold** dan *italic*) menjadi elemen React
const renderFormattedText = (text) => {
  if (!text) return null;
  const parts = text.split(/(\*\*.*?\*\*|\*[^*]+\*)/g);

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-bold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <span key={idx}>{part}</span>;
  });
};

export default function AiChatTab({ messages, isTyping, onSendQuickQuestion }) {
  return (
    <>
      {messages.map((msg) => (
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
            {msg.sender === 'bot' ? renderFormattedText(msg.text) : msg.text}
          </div>
        </div>
      ))}

      {messages.length === 1 && !isTyping && (
        <div className="mt-1 space-y-1.5 pl-9">
          <p className="text-[11px] text-slate-400 font-medium mb-1">
            Pilihan pertanyaan cepat:
          </p>
          {QUICK_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => onSendQuickQuestion(q)}
              className="w-full flex items-center justify-between px-3.5 py-2 bg-white hover:bg-blue-50/70 border border-slate-200/90 hover:border-primary/40 rounded-xl text-xs font-medium text-slate-700 transition-colors text-left cursor-pointer"
            >
              <span>{q}</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            </button>
          ))}
        </div>
      )}

      {isTyping && (
        <div className="flex items-center gap-2 text-xs text-slate-400 pl-9">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
          <span>HINDOM AI sedang mengetik...</span>
        </div>
      )}
    </>
  );
}