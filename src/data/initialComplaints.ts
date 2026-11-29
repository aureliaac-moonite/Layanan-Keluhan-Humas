import { AppNotification, ComplaintCategory, ComplaintTicket, DivisionName } from '../types/complaint';

export const DISTRICTS = [
  'Semua Wilayah',
  'Kec. Tengah',
  'Kec. Utara',
  'Kec. Selatan',
  'Kec. Timur',
] as const;

export const DISTRICT_COORDS: Record<string, { x: number; y: number }> = {
  'Kec. Tengah': { x: 48, y: 46 },
  'Kec. Utara': { x: 45, y: 20 },
  'Kec. Selatan': { x: 38, y: 76 },
  'Kec. Timur': { x: 76, y: 52 },
};

export const CATEGORIES: ComplaintCategory[] = ['Layanan', 'Fasilitas', 'Informasi'];

export const IDENTIFIED_TYPES: { label: string; suggestedDivision: DivisionName }[] = [
  { label: 'Kerusakan Fasilitas Umum', suggestedDivision: 'Operasional' },
  { label: 'Pengaduan Layanan Loket & Administrasi', suggestedDivision: 'Layanan' },
  { label: 'Gangguan Sistem & Portal Digital', suggestedDivision: 'IT' },
  { label: 'Klarifikasi Informasi & Kebijakan Publik', suggestedDivision: 'Humas' },
  { label: 'Kebersihan & Penerangan Lingkungan', suggestedDivision: 'Operasional' },
];

export const DIVISIONS: {
  name: DivisionName;
  fullName: string;
  description: string;
}[] = [
  {
    name: 'IT',
    fullName: 'Divisi Teknologi Informasi',
    description: 'Sistem digital, portal web, jaringan, & aplikasi publik',
  },
  {
    name: 'Operasional',
    fullName: 'Divisi Operasional Lapangan',
    description: 'Pemeliharaan halte, penerangan, taman, & sarana fisik',
  },
  {
    name: 'Layanan',
    fullName: 'Divisi Pelayanan Publik',
    description: 'Loket administrasi, perizinan, antrean, & standar SOP',
  },
  {
    name: 'Humas',
    fullName: 'Divisi Hubungan Masyarakat',
    description: 'Komunikasi publik, klarifikasi resmi, & dokumentasi',
  },
];

// Clean inline SVG illustrations encoded as data URLs for realistic evidence previews (no external URLs)
const svgHalteGelap = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240">
    <rect width="400" height="240" fill="#2A3439"/>
    <rect y="185" width="400" height="55" fill="#414D52"/>
    <rect x="65" y="75" width="270" height="110" rx="6" fill="#374349" stroke="#5E6E74" stroke-width="3"/>
    <rect x="60" y="65" width="280" height="16" rx="4" fill="#6B8E78"/>
    <rect x="110" y="130" width="120" height="14" rx="3" fill="#8EA396"/>
    <circle cx="200" cy="73" r="6" fill="#7C8589"/>
    <text x="200" y="114" text-anchor="middle" fill="#D9E2DC" font-family="sans-serif" font-size="13" font-weight="600">HALTE MERDEKA — PENERANGAN PADAM</text>
    <text x="200" y="216" text-anchor="middle" fill="#CBD5D0" font-family="sans-serif" font-size="11">Foto Bukti Pelapor · Malam Hari (19.45 WIB)</text>
  </svg>`
)}`;

const svgDrainaseTaman = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240">
    <rect width="400" height="240" fill="#E8EFEA"/>
    <rect y="150" width="400" height="90" fill="#D5CCC0"/>
    <ellipse cx="200" cy="182" rx="135" ry="26" fill="#8AA8B3" opacity="0.7"/>
    <rect x="85" y="160" width="230" height="18" rx="4" fill="#68736C"/>
    <rect x="105" y="164" width="32" height="10" rx="2" fill="#3B423D"/>
    <rect x="155" y="164" width="32" height="10" rx="2" fill="#3B423D"/>
    <rect x="205" y="164" width="32" height="10" rx="2" fill="#3B423D"/>
    <rect x="255" y="164" width="32" height="10" rx="2" fill="#3B423D"/>
    <circle cx="90" cy="95" r="38" fill="#6B8E78" opacity="0.85"/>
    <circle cx="315" cy="90" r="44" fill="#7D9D88" opacity="0.8"/>
    <text x="200" y="64" text-anchor="middle" fill="#2F4A39" font-family="sans-serif" font-size="13" font-weight="700">SALURAN TAMAN KOTA TERSUMBAT</text>
    <text x="200" y="222" text-anchor="middle" fill="#4B554E" font-family="sans-serif" font-size="11">Dokumentasi Lapangan · Pintu Masuk Timur</text>
  </svg>`
)}`;

export const INITIAL_COMPLAINTS: ComplaintTicket[] = [
  {
    id: 'tiket-1',
    ticketNumber: 'HMS-2026-014',
    reporterName: 'Rina Kartika',
    location: 'Halte TransKota Jl. Merdeka',
    district: 'Kec. Tengah',
    mapCoords: { x: 46, y: 44 },
    category: 'Fasilitas',
    status: 'Perlu Verifikasi',
    stageStep: 1,
    summary: 'Lampu penerangan Halte Merdeka sisi barat padam total sejak tiga hari lalu.',
    description:
      'Lampu penerangan di Halte TransKota Jl. Merdeka sisi barat mati total sejak tiga hari lalu. Penumpang kesulitan dan merasa kurang aman saat menunggu bus pada malam hari.',
    evidenceUrl: svgHalteGelap,
    evidenceName: 'bukti-halte-merdeka.jpg',
    createdAt: 'Hari ini, 08.15 WIB',
    updatedAt: 'Hari ini, 08.15 WIB',
    coordinationReady: false,
    coordinationNotes: [],
    messages: [
      {
        id: 'm-101',
        sender: 'masyarakat',
        authorName: 'Rina Kartika',
        kind: 'keluhan',
        text: 'Lampu penerangan di Halte TransKota Jl. Merdeka sisi barat mati total sejak tiga hari lalu. Penumpang kesulitan dan merasa kurang aman saat menunggu bus pada malam hari.',
        timestamp: 'Hari ini, 08.15 WIB',
        attachmentUrl: svgHalteGelap,
        attachmentName: 'bukti-halte-merdeka.jpg',
      },
    ],
  },
  {
    id: 'tiket-2',
    ticketNumber: 'HMS-2026-013',
    reporterName: 'Budi Santoso',
    location: 'Kantor Pelayanan Terpadu Kec. Selatan',
    district: 'Kec. Selatan',
    mapCoords: { x: 34, y: 74 },
    category: 'Layanan',
    status: 'Butuh Info Tambahan',
    stageStep: 2,
    summary: 'Pengajuan surat keterangan domisili usaha tertunda lebih dari lima hari kerja.',
    description:
      'Saya mengajukan surat keterangan domisili usaha di loket pelayanan terpadu sejak pekan lalu, namun hingga hari kelima belum ada kejelasan status penerbitan surat.',
    createdAt: 'Kemarin, 14.20 WIB',
    updatedAt: 'Kemarin, 16.05 WIB',
    infoRequestMessage:
      'Mohon lengkapi nomor resi pendaftaran atau tanggal pengajuan berkas beserta nama loket agar tim kami dapat melacak dokumen Anda secara akurat.',
    coordinationReady: false,
    coordinationNotes: [],
    messages: [
      {
        id: 'm-201',
        sender: 'masyarakat',
        authorName: 'Budi Santoso',
        kind: 'keluhan',
        text: 'Saya mengajukan surat keterangan domisili usaha di loket pelayanan terpadu sejak pekan lalu, namun hingga hari kelima belum ada kejelasan status penerbitan surat.',
        timestamp: 'Kemarin, 14.20 WIB',
      },
      {
        id: 'm-202',
        sender: 'humas',
        authorName: 'Staf Humas (Nadia)',
        kind: 'minta_info',
        text: 'Halo Bapak Budi, kami sedang memeriksa laporan Anda. Mohon lengkapi nomor resi pendaftaran atau tanggal pengajuan berkas beserta nama loket agar tim kami dapat melacak dokumen Anda secara akurat.',
        timestamp: 'Kemarin, 16.05 WIB',
      },
    ],
  },
  {
    id: 'tiket-3',
    ticketNumber: 'HMS-2026-012',
    reporterName: 'Dewi Lestari',
    location: 'Portal Layanan Publik · Kec. Utara',
    district: 'Kec. Utara',
    mapCoords: { x: 48, y: 22 },
    category: 'Informasi',
    identifiedType: 'Gangguan Sistem & Portal Digital',
    assignedDivision: 'IT',
    status: 'Koordinasi & Susun Solusi',
    stageStep: 2,
    summary: 'Halaman jadwal layanan keliling di portal web menampilkan galat saat diakses via ponsel.',
    description:
      'Jadwal layanan keliling bulan ini pada portal web resmi tidak dapat dibuka melalui peramban ponsel dan menampilkan pesan halaman tidak ditemukan (404).',
    createdAt: 'Kemarin, 09.40 WIB',
    updatedAt: 'Hari ini, 09.10 WIB',
    coordinationReady: true,
    coordinationNotes: [
      {
        id: 'c-301',
        division: 'Humas',
        author: 'Staf Humas (Nadia)',
        text: 'Tiket tervalidasi sebagai gangguan tautan portal jadwal layanan keliling versi mobile. Mohon dicek tim IT.',
        timestamp: 'Kemarin, 11.15 WIB',
      },
      {
        id: 'c-302',
        division: 'IT',
        author: 'Tim IT (Bagus)',
        text: 'Sudah kami periksa. Tautan redirect untuk perangkat seluler mengarah ke URL lama. Perbaikan routing sudah selesai diterapkan dan halaman jadwal dapat diakses kembali.',
        timestamp: 'Hari ini, 09.10 WIB',
      },
    ],
    solutionDraft:
      'Terima kasih Ibu Dewi atas laporannya. Tim IT kami telah memperbaiki pengalihan tautan halaman jadwal layanan keliling untuk tampilan ponsel, dan kini jadwal terbaru sudah dapat diakses kembali secara normal.',
    messages: [
      {
        id: 'm-301',
        sender: 'masyarakat',
        authorName: 'Dewi Lestari',
        kind: 'keluhan',
        text: 'Jadwal layanan keliling bulan ini pada portal web resmi tidak dapat dibuka melalui peramban ponsel dan menampilkan pesan halaman tidak ditemukan (404).',
        timestamp: 'Kemarin, 09.40 WIB',
      },
    ],
  },
  {
    id: 'tiket-4',
    ticketNumber: 'HMS-2026-011',
    reporterName: 'Hendra Wijaya',
    location: 'Taman Kota Balai Warga, Kec. Timur',
    district: 'Kec. Timur',
    mapCoords: { x: 76, y: 50 },
    category: 'Fasilitas',
    identifiedType: 'Kebersihan & Penerangan Lingkungan',
    assignedDivision: 'Operasional',
    status: 'Menunggu Evaluasi',
    stageStep: 3,
    summary: 'Saluran drainase pintu masuk Taman Kota tersumbat dan menggenangi jalur pejalan kaki.',
    description:
      'Saluran drainase di pintu masuk timur Taman Kota Balai Warga tersumbat tumpukan daun dan sampah plastik sehingga air menggenangi jalur pejalan kaki setelah hujan.',
    evidenceUrl: svgDrainaseTaman,
    evidenceName: 'drainase-taman-timur.jpg',
    createdAt: '2 hari lalu, 10.05 WIB',
    updatedAt: 'Hari ini, 10.00 WIB',
    coordinationReady: true,
    coordinationNotes: [
      {
        id: 'c-401',
        division: 'Operasional',
        author: 'Koordinator Lapangan (Rizal)',
        text: 'Regu kebersihan telah diterjunkan ke pintu masuk timur Taman Kota pukul 08.30 WIB. Sumbatan daun dan endapan sudah dibersihkan tuntas dan kisi drainase dipasang ulang.',
        timestamp: 'Hari ini, 09.30 WIB',
      },
    ],
    officialResponse:
      'Terima kasih Bapak Hendra atas kepeduliannya. Tim Divisi Operasional telah melakukan pembersihan saluran drainase di pintu masuk timur Taman Kota Balai Warga pada pukul 08.30–09.30 WIB dan memastikan aliran air kembali lancar tanpa genangan.',
    messages: [
      {
        id: 'm-401',
        sender: 'masyarakat',
        authorName: 'Hendra Wijaya',
        kind: 'keluhan',
        text: 'Saluran drainase di pintu masuk timur Taman Kota Balai Warga tersumbat tumpukan daun dan sampah plastik sehingga air menggenangi jalur pejalan kaki setelah hujan.',
        timestamp: '2 hari lalu, 10.05 WIB',
        attachmentUrl: svgDrainaseTaman,
        attachmentName: 'drainase-taman-timur.jpg',
      },
      {
        id: 'm-402',
        sender: 'humas',
        authorName: 'Tanggapan Resmi Humas',
        kind: 'solusi',
        text: 'Terima kasih Bapak Hendra atas kepeduliannya. Tim Divisi Operasional telah melakukan pembersihan saluran drainase di pintu masuk timur Taman Kota Balai Warga pada pukul 08.30–09.30 WIB dan memastikan aliran air kembali lancar tanpa genangan.',
        timestamp: 'Hari ini, 10.00 WIB',
      },
    ],
  },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    ticketId: 'tiket-1',
    title: 'Keluhan Baru Masuk',
    message: 'Rina Kartika melaporkan lampu Halte Merdeka padam (Perlu Verifikasi).',
    timestamp: '08.15 WIB',
    read: false,
    targetView: 'peta',
  },
  {
    id: 'notif-2',
    ticketId: 'tiket-3',
    title: 'Catatan Koordinasi Divisi IT',
    message: 'Tim IT selesai memperbaiki routing portal mobile untuk tiket HMS-2026-012.',
    timestamp: '09.10 WIB',
    read: false,
    targetView: 'valid',
  },
  {
    id: 'notif-3',
    ticketId: 'tiket-4',
    title: 'Tanggapan Resmi Terkirim',
    message: 'Solusi tiket HMS-2026-011 telah disampaikan, menunggu evaluasi pelapor.',
    timestamp: '10.00 WIB',
    read: false,
    targetView: 'kanal',
  },
];
