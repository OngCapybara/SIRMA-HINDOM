import {
  collection,
  addDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  serverTimestamp,
  doc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../config/firebase";

const rentsCollection = collection(db, "rents");

// Buat pengajuan booking baru dari Modal Booking Kamar
export const createRentBooking = async ({
  userId,
  userName,
  userEmail,
  room,
  durationType, // 'daily' | 'monthly' | 'yearly'
  totalPrice,
  notes,
}) => {
  const docRef = await addDoc(rentsCollection, {
    userId,
    userName: userName || "Penyewa",
    userEmail: userEmail || "",
    roomId: room.id,
    room_number: room.room_number,
    floor: room.floor || "Lantai 1",
    room_image: room.image_url || "",
    durationType,
    totalPrice: Number(totalPrice) || 0,
    notes: notes?.trim() || "",
    status: "pending_payment", // 'pending_payment' | 'waiting_verification' | 'active' | 'rejected' | 'completed'
    created_at: serverTimestamp(),
  });

  return docRef.id;
};

// Subscribe riwayat sewa milik penyewa tertentu (tanpa Composite Index)
export const subscribeUserRents = (userId, callback) => {
  const q = query(rentsCollection, where("userId", "==", userId));
  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs
      .map((d) => ({
        id: d.id,
        ...d.data(),
      }))
      .sort((a, b) => {
        const timeA = a.created_at?.toMillis?.() || 0;
        const timeB = b.created_at?.toMillis?.() || 0;
        return timeB - timeA;
      });
    callback(items);
  });
};

// Subscribe semua pesanan sewa (untuk Admin Panel)
export const subscribeAllRents = (callback) => {
  const q = query(rentsCollection, orderBy("created_at", "desc"));
  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }));
    callback(items);
  });
};

// Update status sewa (misal saat pembayaran diunggah atau diverifikasi admin)
export const updateRentStatus = async (rentId, status, extraData = {}) => {
  const rentRef = doc(db, "rents", rentId);
  await updateDoc(rentRef, {
    status,
    ...extraData,
    updated_at: serverTimestamp(),
  });
};

// Batalkan pengajuan booking yang belum dibayar atau ditolak
export const cancelRentBooking = async (rentId) => {
  const rentRef = doc(db, "rents", rentId);
  await deleteDoc(rentRef);
};

// Subscribe riwayat pembayaran/transaksi milik penyewa tertentu (tanpa Composite Index)
export const subscribeUserPayments = (userId, callback) => {
  const paymentsCollection = collection(db, "payments");
  const q = query(paymentsCollection, where("userId", "==", userId));
  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs
      .map((d) => ({
        id: d.id,
        ...d.data(),
      }))
      .sort((a, b) => {
        const timeA = a.created_at?.toMillis?.() || 0;
        const timeB = b.created_at?.toMillis?.() || 0;
        return timeB - timeA;
      });
    callback(items);
  });
};

// Kirim bukti transfer ke koleksi 'payments' & update status sewa di 'rents'
export const submitPaymentProof = async ({
  rent,
  userId,
  userName,
  proofBase64,
}) => {
  const paymentsCollection = collection(db, "payments");

  await addDoc(paymentsCollection, {
    rentId: rent.id,
    userId,
    userName: userName || "Penyewa",
    roomId: rent.roomId,
    room_number: rent.room_number,
    durationType: rent.durationType,
    amount: Number(rent.totalPrice) || 0,
    proof_image: proofBase64,
    status: "pending", // 'pending' | 'verified' | 'rejected'
    created_at: serverTimestamp(),
  });

  const rentRef = doc(db, "rents", rent.id);
  await updateDoc(rentRef, {
    status: "waiting_verification",
    updated_at: serverTimestamp(),
  });
};