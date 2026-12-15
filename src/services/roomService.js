import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../config/firebase";

const roomsCollection = collection(db, "rooms");

// Subscribe katalog kamar secara real-time (sesuai ERD: rooms)
export const subscribeRooms = (callback) => {
  const q = query(roomsCollection, orderBy("room_number", "asc"));
  return onSnapshot(q, (snapshot) => {
    const rooms = snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    }));
    callback(rooms);
  });
};

// Tambah atau perbarui data kamar dari Admin Panel
export const saveRoom = async (roomId, roomData) => {
  const roomRef = doc(db, "rooms", roomId);
  await setDoc(
    roomRef,
    {
      roomId,
      room_number: roomData.room_number, // Contoh: "No. 01"
      floor: roomData.floor || "Lantai 1",
      price: {
        daily: Number(roomData.priceDaily) || 0,
        monthly: Number(roomData.priceMonthly) || 0,
        yearly: Number(roomData.priceYearly) || 0,
      },
      facilities: roomData.facilities || [], // Array: ["AC", "WiFi", "Kamar Mandi"]
      status: roomData.status || "tersedia", // "tersedia" | "terisi"
      image_url: roomData.image_url || "",
      updated_at: serverTimestamp(),
    },
    { merge: true }
  );
};

// Ubah status kamar (Tersedia / Terisi) secara instan
export const toggleRoomStatus = async (roomId, nextStatus) => {
  const roomRef = doc(db, "rooms", roomId);
  await updateDoc(roomRef, {
    status: nextStatus,
    updated_at: serverTimestamp(),
  });
};

// Hapus unit kamar
export const deleteRoom = async (roomId) => {
  await deleteDoc(doc(db, "rooms", roomId));
};

// Kompresi gambar lokal menjadi Base64 ringan (< 120KB) untuk Spark Plan gratis
export const compressImageToBase64 = (file, maxWidth = 800, quality = 0.72) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const scale = Math.min(1, maxWidth / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
};