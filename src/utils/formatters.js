export const formatRupiah = (angka) =>
  new Intl.NumberFormat('id-ID').format(angka || 0);

export const formatTanggalPendek = (timestamp) => {
  if (!timestamp) return '-';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const formatTanggalPanjang = (timestamp) => {
  if (!timestamp) return 'Menunggu Aktivasi';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

export const getDurationLabel = (type) => {
  if (type === 'daily') return 'Harian';
  if (type === 'yearly') return 'Tahunan';
  return 'Bulanan';
};