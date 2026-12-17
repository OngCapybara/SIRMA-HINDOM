import {
  doc,
  setDoc,
  updateDoc,
  onSnapshot,
  serverTimestamp,
  collection,
  getDocs,
  writeBatch,
} from "firebase/firestore";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth, db } from "../config/firebase";

const generalSettingsRef = doc(db, "settings", "general");

const DEFAULT_PAYMENT_METHODS = [
  {
    id: "pm-1",
    type: "bank", // 'bank' | 'ewallet'
    provider: "Bank BRI",
    accountNumber: "114-00-1234567-8",
    accountHolder: "Ibu Tuti",
  },
];

// Subscribe pengaturan umum properti & daftar metode pembayaran
export const subscribeGeneralSettings = (callback) => {
  return onSnapshot(generalSettingsRef, (snap) => {
    if (snap.exists()) {
      const data = snap.data();
      const paymentMethods =
        Array.isArray(data.paymentMethods) && data.paymentMethods.length > 0
          ? data.paymentMethods
          : data.bankName
          ? [
              {
                id: "pm-legacy",
                type: "bank",
                provider: data.bankName,
                accountNumber: data.accountNumber || "",
                accountHolder: data.accountHolder || "Ibu Tuti",
              },
            ]
          : DEFAULT_PAYMENT_METHODS;

      callback({
        ...data,
        paymentMethods,
      });
    } else {
      callback({
        propertyName: "HINDOM Pesisir Barat",
        propertyAddress: "Jl. Lintas Barat, Krui, Pesisir Barat, Lampung",
        whatsappNumber: "085768457271",
        surveyHours: "08.00 – 17.00 WIB",
        paymentMethods: DEFAULT_PAYMENT_METHODS,
      });
    }
  });
};

// Simpan pengaturan umum properti & rekening
export const saveGeneralSettings = async (data) => {
  await setDoc(
    generalSettingsRef,
    {
      ...data,
      updated_at: serverTimestamp(),
    },
    { merge: true }
  );
};

// Perbarui profil admin di koleksi Users/{uid}
export const updateAdminProfile = async (uid, profileData) => {
  if (!uid) return;
  const userRef = doc(db, "Users", uid);
  await updateDoc(userRef, {
    ...profileData,
    updated_at: serverTimestamp(),
  });
};

// Kirim email reset password ke email admin yang sedang login
export const sendAdminPasswordReset = async (email) => {
  if (!email) throw new Error("Email akun tidak ditemukan.");
  await sendPasswordResetEmail(auth, email);
};

// Reset seluruh data transaksi & kontrak sewa (aman: tidak menghapus Users, rooms, atau settings)
export const resetTransactionData = async () => {
  const batch = writeBatch(db);

  // 1. Hapus semua dokumen di koleksi payments
  const paymentsSnap = await getDocs(collection(db, "payments"));
  paymentsSnap.forEach((docSnap) => {
    batch.delete(docSnap.ref);
  });

  // 2. Hapus semua dokumen di koleksi rents
  const rentsSnap = await getDocs(collection(db, "rents"));
  rentsSnap.forEach((docSnap) => {
    batch.delete(docSnap.ref);
  });

  // 3. Kembalikan status semua kamar menjadi tersedia
  const roomsSnap = await getDocs(collection(db, "rooms"));
  roomsSnap.forEach((docSnap) => {
    batch.update(docSnap.ref, { status: "available" });
  });

  await batch.commit();
};