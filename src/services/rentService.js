import {
  collection,
  addDoc,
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

// Subscribe riwayat sewa milik penyewa tertentu
export const subscribeUserRents = (userId, callback) => {
  const q = query(
    rentsCollection,
    where("userId", "==", userId),
    orderBy("created_at", "desc")
  );
  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }));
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