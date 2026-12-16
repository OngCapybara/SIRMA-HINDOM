import { useEffect, useState } from 'react';
import { CreditCard, Wallet, Copy, Check } from 'lucide-react';
import { subscribeGeneralSettings } from '../services/settingsService';

export default function PaymentMethodSelector({ selectedMethod, onSelect }) {
  const [methods, setMethods] = useState([]);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    const unsub = subscribeGeneralSettings((settings) => {
      const list = settings?.paymentMethods || [];
      setMethods(list);
      onSelect((prev) => {
        if (prev && list.some((item) => item.id === prev.id)) return prev;
        return list[0] || null;
      });
    });
    return () => unsub();
  }, [onSelect]);

  const handleCopy = (e, item) => {
    e.stopPropagation();
    navigator.clipboard.writeText(item.accountNumber);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (!methods.length) return null;

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold text-slate-800">
        Pilih Tujuan Transfer (Bank / E-Wallet)
      </label>

      <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
        {methods.map((item) => {
          const isSelected = selectedMethod?.id === item.id;
          return (
            <div
              key={item.id}
              onClick={() => onSelect(item)}
              className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-2.5 cursor-pointer ${
                isSelected
                  ? 'border-primary bg-blue-50/50 ring-2 ring-primary/15'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    item.type === 'ewallet'
                      ? 'bg-purple-50 text-purple-600'
                      : 'bg-blue-50 text-primary'
                  }`}
                >
                  {item.type === 'ewallet' ? (
                    <Wallet className="w-4 h-4" />
                  ) : (
                    <CreditCard className="w-4 h-4" />
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-extrabold text-slate-900 truncate">
                      {item.provider}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 text-[9px] font-bold uppercase">
                      {item.type === 'ewallet' ? 'E-Wallet' : 'Bank'}
                    </span>
                  </div>
                  <p className="text-[11px] font-bold text-primary truncate">
                    {item.accountNumber}{' '}
                    <span className="text-slate-400 font-normal">
                      • a.n. {item.accountHolder}
                    </span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => handleCopy(e, item)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:border-primary text-[11px] font-semibold text-slate-600 hover:text-primary shrink-0 cursor-pointer"
                title="Salin Nomor"
              >
                {copiedId === item.id ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-600" />
                    <span className="text-emerald-600">Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Salin</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}