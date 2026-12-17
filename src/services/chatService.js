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

// 1. Fast-Path IR Lokal (0 token API Gemini untuk pertanyaan rutin & tombol cepat)
const tryLocalAnswer = (userMessage, liveRooms = []) => {
  const q = userMessage.toLowerCase().trim();

  // Sapaan singkat
  if (/^(halo|hai|hi|assalamualaikum|permisi|pagi|siang|sore|malam)\b/.test(q) && q.split(/\s+/).length <= 3) {
    return "Halo! Ada yang bisa saya bantu seputar kamar kos & kontrakan HINDOM di Tj. Setia, Pesisir Barat? Anda bisa tanya ketersediaan kamar, harga, fasilitas, atau syarat sewa.";
  }

  // Cek ketersediaan kamar
  if (
    q === "cek ketersediaan kamar" ||
    q === "kamar kosong" ||
    q === "kamar tersedia"
  ) {
    const available = liveRooms.filter((r) => r.status === "tersedia");
    if (!available.length) {
      return "Saat ini seluruh unit kamar HINDOM sedang terisi. Silakan hubungi Ibu Tuti melalui tab Live Chat untuk informasi daftar tunggu.";
    }
    const list = available
      .map(
        (r) =>
          `• Kamar ${r.room_number} (${r.floor || "Lt.1"}) – Rp ${formatRupiah(
            r.price?.monthly
          )}/bln`
      )
      .join("\n");
    return `Saat ini ada ${available.length} kamar tersedia:\n${list}\n\nAnda dapat langsung melakukan booking melalui menu Katalog Kamar.`;
  }

  // Informasi harga sewa
  if (q === "informasi harga sewa" || q === "harga kamar") {
    if (!liveRooms.length) {
      return "Data harga kamar belum tersedia saat ini. Silakan tanyakan langsung kepada Ibu Tuti melalui tab Live Chat.";
    }
    const prices = liveRooms
      .map((r) => r.price?.monthly || 0)
      .filter((p) => p > 0);
    if (!prices.length) {
      return "Harga kamar dapat dilihat langsung pada menu Katalog Kamar.";
    }
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    return `Tarif sewa kamar di HINDOM berkisar antara Rp ${formatRupiah(
      min
    )} hingga Rp ${formatRupiah(
      max
    )} per bulan (tersedia pula pilihan durasi sewa sesuai masing-masing unit). Cek detail tiap kamar di menu Katalog Kamar.`;
  }

  // Rekomendasi kamar terbaik (urutkan kamar tersedia berdasarkan harga termurah & fasilitas terbanyak)
  if (q === "rekomendasi kamar terbaik") {
    const available = liveRooms.filter((r) => r.status === "tersedia");
    if (!available.length) {
      return "Maaf, belum ada kamar yang tersedia untuk direkomendasikan saat ini. Silakan hubungi Ibu Tuti di tab Live Chat.";
    }
    const sorted = [...available].sort((a, b) => {
      const priceDiff = (a.price?.monthly || 0) - (b.price?.monthly || 0);
      if (priceDiff !== 0) return priceDiff;
      return (b.facilities?.length || 0) - (a.facilities?.length || 0);
    });
    const top = sorted.slice(0, 2);
    const list = top
      .map((r, i) => {
        const fac = (r.facilities || []).slice(0, 4).join(", ");
        return `${i + 1}. Kamar ${r.room_number} (${r.floor || "Lt.1"}) – Rp ${formatRupiah(
          r.price?.monthly
        )}/bln${fac ? ` | Fasilitas: ${fac}` : ""}`;
      })
      .join("\n");
    return `Berikut rekomendasi kamar tersedia terbaik saat ini:\n${list}\n\nSilakan klik menu Katalog Kamar untuk melihat foto lengkap dan booking.`;
  }

  return null;
};

// 2. Mesin Information Retrieval (IR) lokal untuk memilih dokumen paling relevan & hemat token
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
      roomContextText =
        "DATA KAMAR LIVE: Belum ada unit kamar terdaftar di database.";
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

// 3. Panggil Google Gemini API dengan konteks hasil retrieval (jika tidak tertangkap Fast-Path)
export const askHindomAI = async (
  userMessage,
  chatHistory = [],
  liveRooms = []
) => {
  // Cek jawaban instan lokal (0 token) terlebih dahulu
  const localReply = tryLocalAnswer(userMessage, liveRooms);
  if (localReply) return localReply;

  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    return "Konfigurasi VITE_GEMINI_API_KEY belum ditemukan di .env. Silakan hubungi pengelola.";
  }

  const model = "gemini-3.5-flash-lite";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const retrievedContext = retrieveRelevantContext(userMessage, liveRooms);

  const systemPrompt = `Kamu adalah HINDOM AI Assistant (pengelolaan kos & kontrakan HINDOM di Tj. Setia, Pesisir Selatan, Pesisir Barat, Lampung). Jawab ramah, singkat, akurat dalam Bahasa Indonesia HANYA berdasarkan konteks berikut. Jika tidak ada di konteks, arahkan ke tab "Live Chat" untuk bicara dengan Ibu Tuti.\n\nKONTEKS RELEVAN:\n${retrievedContext}`;

  // Cegah pesan terakhir user terkirim dobel (karena ChatWidget sudah memasukkannya ke chatHistory)
  const historyWithoutCurrent =
    chatHistory.length > 0 &&
    chatHistory[chatHistory.length - 1]?.sender === "user" &&
    chatHistory[chatHistory.length - 1]?.text === userMessage
      ? chatHistory.slice(0, -1)
      : chatHistory;

  // Kirim maksimal 4 pesan sebelumnya agar konsumsi token tetap rendah
  const contents = [
    ...historyWithoutCurrent.slice(-4).map((msg) => ({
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

// 4. Subscribe pesan Live Chat antara Penyewa dan Admin (Ibu Tuti)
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

// 5. Kirim pesan Live Chat ke Firestore (dari Penyewa maupun Admin)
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

// 6. Subscribe seluruh ruang obrolan untuk Admin Inbox (/admin/obrolan)
export const subscribeAllChatRooms = (callback) => {
  const chatsRef = collection(db, "chats");
  return onSnapshot(chatsRef, (snapshot) => {
    const rooms = snapshot.docs
      .map((d) => ({
        id: d.id,
        ...d.data(),
      }))
      .sort((a, b) => {
        const tA =
          a.updated_at?.toMillis?.() || a.lastMessageAt?.toMillis?.() || 0;
        const tB =
          b.updated_at?.toMillis?.() || b.lastMessageAt?.toMillis?.() || 0;
        return tB - tA;
      });
    callback(rooms);
  });
};

// 7. Alias subscribe pesan untuk Admin Inbox
export const subscribeChatMessages = (chatId, callback) => {
  if (!chatId) return () => {};
  return subscribeLiveChat(chatId, callback);
};

// 8. Kirim balasan pesan sebagai Admin (Ibu Tuti)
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

// 9. Tandai obrolan sudah dibaca oleh Admin
export const markChatAsReadByAdmin = async (chatId) => {
  if (!chatId) return;
  await setDoc(
    doc(db, "chats", chatId),
    { unreadByAdmin: false },
    { merge: true }
  );
};