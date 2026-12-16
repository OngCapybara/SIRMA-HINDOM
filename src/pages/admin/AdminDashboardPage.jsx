import { useEffect, useState } from 'react';
import { Calendar, Download } from 'lucide-react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { subscribeRooms } from '../../services/roomService';
import AdminKpiCards from '../../components/admin/AdminKpiCards';
import RevenueChartCard from '../../components/admin/RevenueChartCard';
import RecentNotificationsCard from '../../components/admin/RecentNotificationsCard';
import QuickRoomStatusGrid from '../../components/admin/QuickRoomStatusGrid';

export default function AdminDashboardPage() {
  const [rooms, setRooms] = useState([]);
  const [rents, setRents] = useState([]);
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    const unsubRooms = subscribeRooms(setRooms);
    const unsubRents = onSnapshot(collection(db, 'rents'), (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort(
          (a, b) =>
            (b.created_at?.toMillis?.() || 0) - (a.created_at?.toMillis?.() || 0)
        );
      setRents(list);
    });
    const unsubPayments = onSnapshot(collection(db, 'payments'), (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort(
          (a, b) =>
            (b.created_at?.toMillis?.() || 0) - (a.created_at?.toMillis?.() || 0)
        );
      setPayments(list);
    });

    return () => {
      unsubRooms();
      unsubRents();
      unsubPayments();
    };
  }, []);

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Dashboard Ringkasan Operasional
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Pantau performa hunian kamar, pendapatan, dan aktivitas terbaru di Pesisir Barat.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 shadow-2xs">
            <Calendar className="w-4 h-4 text-primary" />
            <span>
              {new Date().toLocaleDateString('id-ID', {
                month: 'long',
                year: 'numeric',
              })}
            </span>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold shadow-sm shadow-blue-600/20 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Unduh Laporan</span>
          </button>
        </div>
      </div>

      {/* 4 Kartu KPI Atas */}
      <AdminKpiCards rooms={rooms} payments={payments} />

      {/* Baris Tengah: Grafik Pendapatan & Notifikasi Terbaru */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <RevenueChartCard payments={payments} />
        <RecentNotificationsCard payments={payments} rents={rents} />
      </div>

      {/* Status Cepat Kamar Kontrakan */}
      <QuickRoomStatusGrid rooms={rooms} rents={rents} />
    </div>
  );
}