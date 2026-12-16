import { useMemo } from 'react';
import { formatRupiah } from '../../utils/formatters';

export default function RevenueChartCard({ payments }) {
  const monthlyChart = useMemo(() => {
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
      'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
    ];
    const now = new Date();
    const result = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mIdx = d.getMonth();
      const yVal = d.getFullYear();

      const total = payments
        .filter((p) => {
          if (p.status !== 'verified' || !p.created_at?.toDate) return false;
          const pDate = p.created_at.toDate();
          return pDate.getMonth() === mIdx && pDate.getFullYear() === yVal;
        })
        .reduce((acc, cur) => acc + (Number(cur.amount) || 0), 0);

      result.push({
        label: months[mIdx],
        amount: total,
        isCurrent: i === 0,
      });
    }

    const maxVal = Math.max(...result.map((r) => r.amount), 1000000);
    return result.map((r) => ({
      ...r,
      heightPercent: Math.max(15, Math.round((r.amount / maxVal) * 100)),
    }));
  }, [payments]);

  return (
    <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs flex flex-col justify-between">
      <div className="flex items-start justify-between gap-2 mb-6">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">
            Grafik Pendapatan
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Pertumbuhan omzet pembayaran sewa kamar terverifikasi
          </p>
        </div>
        <span className="px-3 py-1 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600">
          6 Bulan Terakhir
        </span>
      </div>

      <div className="h-52 flex items-end justify-between gap-3 pt-6 px-2 border-b border-slate-100">
        {monthlyChart.map((bar) => (
          <div
            key={bar.label}
            className="flex-1 flex flex-col items-center gap-2 h-full justify-end group"
          >
            <span className="text-[10px] font-bold text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">
              Rp {formatRupiah(bar.amount)}
            </span>
            <div
              style={{ height: `${bar.heightPercent}%` }}
              className={`w-full max-w-[42px] rounded-t-xl transition-all duration-300 ${
                bar.isCurrent
                  ? 'bg-primary shadow-sm shadow-blue-600/20'
                  : 'bg-blue-200/80 group-hover:bg-blue-400'
              }`}
            />
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between px-2 pt-2">
        {monthlyChart.map((bar) => (
          <span
            key={bar.label}
            className={`flex-1 text-center text-xs font-semibold ${
              bar.isCurrent ? 'text-primary font-bold' : 'text-slate-400'
            }`}
          >
            {bar.label}
          </span>
        ))}
      </div>
    </div>
  );
}