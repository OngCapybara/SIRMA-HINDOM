# 🏠 SIRMA-HINDOM
**Sistem Informasi Reservasi dan Manajemen Sewa Kontrakan Hindom Berbasis Web Menggunakan Fitur Chatbot dan Live Chat**

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth_%26_Firestore-FFCA28?logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?logo=vercel&logoColor=white)](https://vercel.com/)

---

## 📋 Tentang Proyek
**SIRMA-HINDOM** adalah aplikasi web reservasi dan manajemen penyewaan kamar untuk **Kontrakan & Penginapan Hindom** (berlokasi di Pesisir Barat, Lampung, dengan kapasitas 8 kamar). Proyek ini dirancang untuk mendigitalisasi proses pengecekan ketersediaan kamar secara *real-time*, pemesanan jarak jauh (harian, bulanan, maupun tahunan), pemantauan jatuh tempo pembayaran sewa, serta komunikasi negosiasi antara calon penyewa dan pengelola.

### 👥 Tim Pengembang (Universitas Teknokrat Indonesia)
* **Nayla Vega Aliandra** (`24312207`)
* **Ong Azis Saliem** (`24312043`)
* **Zarir Azizah Munawaroh** (`24312053`)

**Mitra Proyek:** Kontrakan & Penginapan Hindom (Ibu Tuti) — Pesisir Barat, Lampung.

---

## ✨ Fitur Utama
* **Katalog & Status Kamar Real-Time:** Menampilkan informasi fasilitas, tarif sewa (harian/bulanan/tahunan), serta status ketersediaan 8 kamar secara langsung dari Cloud Firestore.
* **Reservasi & Booking Online:** Pengajuan sewa kamar dari jarak jauh tanpa perlu survei fisik ke lokasi.
* **Monitoring Jatuh Tempo Sewa:** Dasbor pemantauan tanggal masuk dan pengingat tenggat pembayaran sewa bagi penyewa maupun admin.
* **Chatbot Interaktif (Groq API):** Asisten virtual 24/7 untuk menjawab pertanyaan umum dan memberikan rekomendasi kamar secara otomatis.
* **Live Chat & Negosiasi:** Sarana komunikasi langsung antara calon penyewa dan Ibu Tuti untuk negosiasi harga atau permintaan khusus.
* **Verifikasi Pembayaran:** Unggah bukti transfer rekening resmi dan pantau status konfirmasi pembayaran.

---

## 🛠️ Tech Stack
* **Frontend:** React.js (Vite), React Router DOM, Tailwind CSS v4, Lucide Icons
* **Backend & Database:** Firebase Authentication & Cloud Firestore
* **AI Integration:** Groq API (Chatbot)
* **Deployment:** Vercel

---

## 🗄️ Struktur Koleksi Database (Cloud Firestore)
Mengacu pada rancangan ERD sistem, database Firestore disusun ke dalam koleksi utama berikut:
* `Users` — Menyimpan profil pengguna (`uid`, `name`, `email`, `phone_number`, `role`: `guest` | `admin`, `create_at`).
* `rooms` — Data master 8 kamar kontrakan (`roomId`, `room_number`, `price`, `facilities`, `status`).
* `rents` — Data transaksi penyewaan (`rentId`, `userId`, `roomId`, `start_date`, `next_due_date`, `status`).
* `payments` — Riwayat dan bukti pembayaran (`paymentId`, `rentId`, `amount`, `payment_date`, `proof_image_url`, `status`).
* `chats` & subkoleksi `message` — Ruang percakapan Live Chat dan riwayat pesan dengan Chatbot.

---

## 🚀 Cara Menjalankan di Lokal (Development)

1. **Clone repositori ini:**
   ```bash
   git clone https://github.com/OngCapybara/SIRMA-HINDOM.git
   cd sirma-hindom
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Konfigurasi Environment Variables:**
   Buat file `.env` di root direktori project dan isi kredensial Firebase serta Groq API milik Anda:
   ```env
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
   VITE_GROQ_API_KEY=your_groq_api_key
   ```

4. **Jalankan server pengembangan:**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:5173` di browser Anda.

---

## 📄 Lisensi
Proyek ini dikembangkan untuk memenuhi tugas mata kuliah **Proyek Perangkat Lunak (PPL)** di Universitas Teknokrat Indonesia serta membantu digitalisasi operasional **Kontrakan & Penginapan Hindom**.