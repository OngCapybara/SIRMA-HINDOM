import {
  collection,
  doc,
  setDoc,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../config/firebase";
import { HINDOM_KNOWLEDGE_CHUNKS } from "../data/hindomKnowledge";

const formatRupiah = (angka) =>
  new Intl.NumberFormat("id-ID").format(angka || 0);

// 1. Mesin Information Retrieval (IR) lokal untuk memilih dokumen paling relevan & hemat token
const retrieveRelevantContext = (userQuery, liveRooms = []) => {
  const qLower = userQuery.toLowerCase();
  const tokens = qLower.split(/\W+/).filter((t) => t.length > 2);

  // Hitung skor kecocokan setiap chunk pengetahuan statis
  const scoredChunks = HINDOM_KNOWLEDGE_CHUNKS.map((chunk) => {
    let score = 0;
    for (const kw of chunk.keywords) {
      if (qLower.includes(kw)) score += 3;
      else if (tokens.some((t) => kw.includes(t))) score += 1;
    }
    return { ...chunk, score };
  })
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2); // Ambil maksimal 2 chunk teratas agar hemat token

  const retrievedDocsText =
    scoredChunks.length > 0
      ? scoredChunks.map((c) => `- ${c.content}`).join("\n")
      : `- ${HINDOM_KNOWLEDGE_CHUNKS[0].content}`;

  // Cek apakah pertanyaan membutuhkan data stok/harga kamar real-time dari Firestore
  const needsRoomData = [
    "kamar",
    "tersedia",
    "kosong",
    "terisi",
    "harga",
    "tarif",
    "rekomendasi",
    "unit",
    "lantai",
    "ac",
    "wifi",
    "booking",
    "no",
  ].some((kw) => qLower.includes(kw));

  let roomContextText = "";
  if (needsRoomData) {
    if (!liveRooms.length) {
      roomContextText = "DATA KAMAR LIVE: Belum ada unit kamar terdaftar di database.";
    } else {
      const available = liveRooms.filter((r) => r.status === "tersedia");
      const compactList = liveRooms
        .map(
          (r) =>
            `${r.room_number} (${r.floor || "Lt.1"}, ${r.status.toUpperCase()}, Rp ${formatRupiah(
              r.price?.monthly
            )}/bln, [${(r.facilities || []).join(",")}])`
        )
        .join("; ");

      roomContextText = `DATA KAMAR LIVE (${available.length}/${liveRooms.length} tersedia): ${compactList}`;
    }
  }

  return [retrievedDocsText, roomContextText].filter(Boolean).join("\n\n");
};

// 2. Panggil Google Gemini API dengan konteks hasil retrieval
export const askHindomAI = async (userMessage, chatHistory = [], liveRooms = []) => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  if (!apiKey) {
    return "Konfigurasi VITE_GEMINI_API_KEY belum ditemukan di .env. Silakan hubungi pengelola.";
  }

  const model = "gemini-3.5-flash-lite";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const retrievedContext = retrieveRelevantContext(userMessage, liveRooms);

  const systemPrompt = `Kamu adalah HINDOM AI Assistant (pengelolaan kos & kontrakan HINDOM di Krui, Pesisir Barat, Lampung). Jawab ramah, singkat, akurat dalam Bahasa Indonesia HANYA berdasarkan konteks berikut. Jika tidak ada di konteks, arahkan ke tab "Live Chat" untuk bicara dengan Ibu Tuti.\n\nKONTEKS RELEVAN:\n${retrievedContext}`;

  // Kirim maksimal 4 pesan terakhir agar konsumsi token tetap rendah
  const contents = [
    ...chatHistory.slice(-4).map((msg) => ({
      role: msg.sender === "user" ? "user" : "model",
      parts: [{ text: msg.text }],
    })),
    {
      role: "user",
      parts: [{ text: userMessage }],
    },
  ];

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: systemPrompt }],
      },
      contents,
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 350,
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini API Error: ${response.status}`);
  }

  const data = await response.json();
  return (
    data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
    "Maaf, saya sedang mengalami kendala memproses pertanyaan Anda."
  );
};

// 3. Subscribe pesan Live Chat antara Penyewa dan Admin (Ibu Tuti)
export const subscribeLiveChat = (userId, callback) => {
  const messagesRef = collection(db, "chats", userId, "message");
  const q = query(messagesRef, orderBy("created_at", "asc"));
  return onSnapshot(q, (snapshot) => {
    const messages = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }));
    callback(messages);
  });
};

// 4. Kirim pesan Live Chat ke Firestore (dari Penyewa maupun Admin)
export const sendLiveChatMessage = async ({
  userId,
  userName,
  senderRole,
  text,
}) => {
  const chatDocRef = doc(db, "chats", userId);
  await setDoc(
    chatDocRef,
    {
      userId,
      userName: userName || "Penyewa",
      lastMessage: text,
      lastSenderRole: senderRole,
      unreadByAdmin: senderRole !== "admin",
      updated_at: serverTimestamp(),
    },
    { merge: true }
  );

  const messagesRef = collection(db, "chats", userId, "message");
  await addDoc(messagesRef, {
    senderRole,
    senderName: userName || "Penyewa",
    text,
    created_at: serverTimestamp(),
  });
};

// 5. Subscribe seluruh ruang obrolan untuk Admin Inbox (/admin/obrolan)
export const subscribeAllChatRooms = (callback) => {
  const chatsRef = collection(db, "chats");
  return onSnapshot(chatsRef, (snapshot) => {
    const rooms = snapshot.docs
      .map((d) => ({
        id: d.id,
        ...d.data(),
      }))
      .sort((a, b) => {
        const tA = a.updated_at?.toMillis?.() || a.lastMessageAt?.toMillis?.() || 0;
        const tB = b.updated_at?.toMillis?.() || b.lastMessageAt?.toMillis?.() || 0;
        return tB - tA;
      });
    callback(rooms);
  });
};

// 6. Alias subscribe pesan untuk Admin Inbox
export const subscribeChatMessages = (chatId, callback) => {
  if (!chatId) return () => {};
  return subscribeLiveChat(chatId, callback);
};

// 7. Kirim balasan pesan sebagai Admin (Ibu Tuti)
export const sendAdminChatMessage = async ({
  chatId,
  adminId,
  adminName = "Ibu Tuti",
  text,
}) => {
  if (!chatId || !text.trim()) return;
  const cleanText = text.trim();

  await setDoc(
    doc(db, "chats", chatId),
    {
      lastMessage: cleanText,
      lastSenderRole: "admin",
      unreadByAdmin: false,
      updated_at: serverTimestamp(),
    },
    { merge: true }
  );

  const messagesRef = collection(db, "chats", chatId, "message");
  await addDoc(messagesRef, {
    senderId: adminId,
    senderName: adminName,
    senderRole: "admin",
    text: cleanText,
    created_at: serverTimestamp(),
  });
};

// 8. Tandai obrolan sudah dibaca oleh Admin
export const markChatAsReadByAdmin = async (chatId) => {
  if (!chatId) return;
  await setDoc(
    doc(db, "chats", chatId),
    { unreadByAdmin: false },
    { merge: true }
  );
};