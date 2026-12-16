import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth, db } from "../config/firebase";

const generalSettingsRef = doc(db, "settings", "general");

// Subscribe pengaturan umum properti & rekening pembayaran
export const subscribeGeneralSettings = (callback) => {
  return onSnapshot(generalSettingsRef, (snap) => {
    if (snap.exists()) {
      callback(snap.data());
    } else {
      callback({
        propertyName: "HINDOM Pesisir Barat",
        propertyAddress: "Jl. Lintas Barat, Krui, Pesisir Barat, Lampung",
        whatsappNumber: "6281273889921",
        bankName: "Bank Mandiri",
        accountNumber: "114-00-1234567-8",
        accountHolder: "Ibu Tuti",
        surveyHours: "08.00 – 17.00 WIB",
        autoConfirmNotice: true,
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