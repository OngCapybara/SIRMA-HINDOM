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
  writeBatch,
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
  paymentMethod = "Transfer Bank",
}) => {
  const batch = writeBatch(db);
  const paymentRef = doc(collection(db, "payments"));

  batch.set(paymentRef, {
    rentId: rent.id,
    userId,
    userName,
    roomId: rent.roomId,
    room_number: rent.room_number,
    durationType: rent.durationType,
    amount: rent.totalPrice,
    paymentMethod,
    proof_image: proofBase64,
    status: "pending",
    created_at: serverTimestamp(),
  });

  const rentRef = doc(db, "rents", rent.id);
  batch.update(rentRef, {
    status: "waiting_verification",
    updated_at: serverTimestamp(),
  });

  await batch.commit();
};

// Subscribe semua transaksi pembayaran (untuk Admin Panel)
export const subscribeAllPayments = (callback) => {
  const paymentsCollection = collection(db, "payments");
  return onSnapshot(paymentsCollection, (snapshot) => {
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

// Hitung tanggal mulai & jatuh tempo kontrak berdasarkan durasi sewa
const calculateContractDates = (durationType) => {
  const start = new Date();
  const due = new Date(start);

  if (durationType === "daily") {
    due.setDate(due.getDate() + 1);
  } else if (durationType === "yearly") {
    due.setFullYear(due.getFullYear() + 1);
  } else {
    due.setMonth(due.getMonth() + 1);
  }

  const fmt = (d) =>
    d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return {
    start_date: fmt(start),
    due_date: fmt(due),
  };
};

// Verifikasi atau tolak bukti pembayaran oleh Admin secara atomik (writeBatch)
export const verifyPaymentTransaction = async ({
  payment,
  decision, // 'verified' | 'rejected'
  rejectReason = "",
}) => {
  const batch = writeBatch(db);
  const paymentRef = doc(db, "payments", payment.id);

  if (decision === "verified") {
    const { start_date, due_date } = calculateContractDates(payment.durationType);

    batch.update(paymentRef, {
      status: "verified",
      verified_at: serverTimestamp(),
    });

    if (payment.rentId) {
      const rentRef = doc(db, "rents", payment.rentId);
      batch.update(rentRef, {
        status: "active",
        start_date,
        due_date,
        updated_at: serverTimestamp(),
      });
    }

    if (payment.roomId) {
      const roomRef = doc(db, "rooms", payment.roomId);
      batch.update(roomRef, {
        status: "terisi",
        updated_at: serverTimestamp(),
      });
    }
  } else {
    batch.update(paymentRef, {
      status: "rejected",
      reject_reason: rejectReason.trim() || "Bukti transfer tidak valid",
      verified_at: serverTimestamp(),
    });

    if (payment.rentId) {
      const rentRef = doc(db, "rents", payment.rentId);
      batch.update(rentRef, {
        status: "rejected",
        updated_at: serverTimestamp(),
      });
    }
  }

  await batch.commit();
};

// Parse tanggal format Indonesia ("18 Des 2026") atau fallback ke hari ini
const parseIndoDateOrNow = (dateStr) => {
  if (!dateStr) return new Date();
  const months = {
    jan: 0, februari: 1, feb: 1, mar: 2, apr: 3, mei: 4,
    jun: 5, jul: 6, agu: 7, agt: 7, sep: 8, okt: 9, nov: 10, des: 11,
  };
  const parts = dateStr.trim().split(/\s+/);
  if (parts.length === 3) {
    const day = parseInt(parts[0], 10);
    const monthIdx = months[parts[1].toLowerCase().slice(0, 3)];
    const year = parseInt(parts[2], 10);
    if (!isNaN(day) && monthIdx !== undefined && !isNaN(year)) {
      return new Date(year, monthIdx, day);
    }
  }
  return new Date();
};

const formatIndoDate = (d) =>
  d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

// Perpanjang masa aktif kontrak sewa oleh Admin & catat ke riwayat payments
export const extendRentContract = async ({
  rent,
  extensionDurationType, // 'daily' | 'monthly' | 'yearly'
  extensionPrice,
}) => {
  const batch = writeBatch(db);
  const rentRef = doc(db, "rents", rent.id);

  // Mulai hitung dari due_date lama jika masih berlaku, atau dari hari ini jika sudah lewat
  const now = new Date();
  const currentDue = parseIndoDateOrNow(rent.due_date);
  const baseDate = currentDue > now ? currentDue : now;
  const newDue = new Date(baseDate);

  if (extensionDurationType === "daily") {
    newDue.setDate(newDue.getDate() + 1);
  } else if (extensionDurationType === "yearly") {
    newDue.setFullYear(newDue.getFullYear() + 1);
  } else {
    newDue.setMonth(newDue.getMonth() + 1);
  }

  const newDueFormatted = formatIndoDate(newDue);

  batch.update(rentRef, {
    status: "active",
    durationType: extensionDurationType,
    due_date: newDueFormatted,
    totalPrice: (Number(rent.totalPrice) || 0) + (Number(extensionPrice) || 0),
    updated_at: serverTimestamp(),
  });

  // Catat otomatis ke koleksi payments sebagai pembayaran terverifikasi
  const newPaymentRef = doc(collection(db, "payments"));
  batch.set(newPaymentRef, {
    rentId: rent.id,
    userId: rent.userId || "",
    userName: rent.userName || "Penyewa",
    roomId: rent.roomId || "",
    room_number: rent.room_number || "",
    durationType: extensionDurationType,
    amount: Number(extensionPrice) || 0,
    note: "Perpanjangan kontrak via Panel Admin",
    status: "verified",
    created_at: serverTimestamp(),
    verified_at: serverTimestamp(),
  });

  await batch.commit();
  return newDueFormatted;
};

// Akhiri kontrak sewa (checkout) & kembalikan status kamar menjadi 'tersedia'
export const completeRentContract = async (rent) => {
  const batch = writeBatch(db);
  const rentRef = doc(db, "rents", rent.id);

  batch.update(rentRef, {
    status: "completed",
    completed_at: serverTimestamp(),
    updated_at: serverTimestamp(),
  });

  if (rent.roomId) {
    const roomRef = doc(db, "rooms", rent.roomId);
    batch.update(roomRef, {
      status: "tersedia",
      updated_at: serverTimestamp(),
    });
  }

  await batch.commit();
};

