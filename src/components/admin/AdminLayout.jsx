import { useEffect, useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import {
  doc,
  getDoc,
  collection,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import { auth, db } from '../../config/firebase';
import AdminNavbar from './AdminNavbar';
import AdminSidebar from './AdminSidebar';
import AdminFooter from './AdminFooter';

export default function AdminLayout() {
  const [adminProfile, setAdminProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pendingPaymentsCount, setPendingPaymentsCount] = useState(0);
  const [chatRoomsCount, setChatRoomsCount] = useState(0);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const snap = await getDoc(doc(db, 'Users', user.uid));
        if (snap.exists() && snap.data().role === 'admin') {
          setAdminProfile({ uid: user.uid, ...snap.data() });
        } else {
          setAdminProfile(false);
        }
      } else {
        setAdminProfile(false);
      }
      setLoading(false);
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!adminProfile) return;

    const qPayments = query(
      collection(db, 'payments'),
      where('status', '==', 'pending')
    );
    const unsubPay = onSnapshot(qPayments, (snap) => {
      setPendingPaymentsCount(snap.size);
    });

    const unsubChats = onSnapshot(collection(db, 'chats'), (snap) => {
      setChatRoomsCount(snap.size);
    });

    return () => {
      unsubPay();
      unsubChats();
    };
  }, [adminProfile]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (adminProfile === false) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/70">
      <AdminNavbar
        adminProfile={adminProfile}
        pendingPaymentsCount={pendingPaymentsCount}
      />
      <div className="flex-1 flex flex-col lg:flex-row max-w-[1440px] w-full mx-auto">
        <AdminSidebar
          adminProfile={adminProfile}
          pendingPaymentsCount={pendingPaymentsCount}
          unreadChatsCount={chatRoomsCount}
        />
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          <Outlet context={{ adminProfile }} />
        </main>
      </div>
      <AdminFooter />
    </div>
  );
}