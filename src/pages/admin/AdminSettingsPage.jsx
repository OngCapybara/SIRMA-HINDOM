import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { subscribeGeneralSettings } from '../../services/settingsService';
import AdminSettingsForm from '../../components/admin/AdminSettingsForm';
import DangerZoneResetCard from '../../components/admin/DangerZoneResetCard';

export default function AdminSettingsPage() {
  const { adminProfile } = useOutletContext() || {};
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    const unsub = subscribeGeneralSettings(setSettings);
    return () => unsub();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <nav className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
          <span>Panel Admin</span>
          <span>/</span>
          <span className="text-primary font-semibold">Pengaturan</span>
        </nav>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
          Pengaturan Panel &amp; Properti
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Kelola profil pengelola utama, informasi kontrakan, dan rekening pembayaran sewa.
        </p>
      </div>

      <AdminSettingsForm
        key={`${adminProfile?.uid || 'guest'}-${settings ? 'loaded' : 'default'}`}
        adminProfile={adminProfile}
        initialSettings={settings}
      />
      
      <DangerZoneResetCard />
    </div>
  );
}