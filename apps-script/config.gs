// Konfigurasi dan skema Planet Production API.
// Semua file di folder ini disalin ke satu project Apps Script. Hanya deklarasi
// fungsi dan var di tingkat atas; tidak ada kode yang jalan saat file dimuat.

var APP_VERSI_SKEMA = 1;
var TZ = 'Asia/Jakarta';
var SESI_JAM = 12;
var FOTO_TOKEN_DETIK = 300;
var MAKS_FOTO_PER_NOTA = 5;
var MAKS_FOTO_BYTE = 2 * 1024 * 1024;
var MAKS_THUMB_BYTE = 300 * 1024;
var MAKS_ITEM_SEWA = 20;
var LOGIN_GAGAL_MAKS = 10;
var LOGIN_GAGAL_DETIK = 15 * 60;

var ROLES = ['admin', 'editor_orkes', 'editor_vl', 'crew'];

// 'w' = tulis (juga baca), 'r' = baca, tidak ada = tidak boleh.
var HAK = {
  admin: { ringkasan: 'w', orkes: 'w', teknis: 'w', vl: 'w', nota: 'w', talent: 'w', artis: 'w', sewa: 'w', alat: 'w', log: 'w', pengaturan: 'w' },
  editor_orkes: { ringkasan: 'r', orkes: 'w', teknis: 'w', vl: 'r', nota: 'r', talent: 'w', artis: 'w', sewa: 'w', alat: 'w' },
  editor_vl: { ringkasan: 'r', orkes: 'r', teknis: 'r', vl: 'w', nota: 'w', talent: 'r', artis: 'r', sewa: 'r', alat: 'r' },
  crew: { ringkasan: 'r', orkes: 'r', teknis: 'r', vl: 'r', sewa: 'r', alat: 'r' },
};

var WAKTU = ['siang', 'malam', 'seharian'];
var STATUS = ['rencana', 'fix', 'batal'];

// Kolom yang disimpan sebagai angka. Selain ini semuanya teks (format '@')
// supaya tanggal 'YYYY-MM-DD' tidak diubah Sheets menjadi tipe tanggal.
var KOLOM_ANGKA = ['jumlah_stok', 'harga', 'total', 'fee', 'versi', 'nilai_angka'];

var BASE_JADWAL = ['id', 'nomor', 'tanggal_mulai', 'tanggal_selesai', 'waktu', 'status'];
var TAIL_JADWAL = ['timpa_alasan', 'versi', 'dibuat', 'dibuat_oleh', 'diubah', 'diubah_oleh'];
var TEKNIS = ['panggung', 'sound', 'lighting', 'pagar', 'drum', 'shooting', 'led'];

var SCHEMA = {
  users: ['id', 'username', 'nama', 'role', 'status', 'salt', 'password_hash', 'must_change_password', 'dibuat', 'diubah'],
  sessions: ['token_hash', 'user_id', 'dibuat', 'kedaluwarsa'],
  counters: ['kunci', 'nilai'],
  app_config: ['kunci', 'nilai'],
  alat: ['id', 'nama', 'kategori', 'jumlah_stok', 'aktif', 'versi', 'dibuat', 'diubah', 'diubah_oleh'],
  jadwal_orkes: BASE_JADWAL.concat(['acara', 'klien', 'lokasi', 'kontak', 'pemain', 'alat', 'catatan'], TEKNIS, TAIL_JADWAL),
  jadwal_v_l: BASE_JADWAL.concat(['orkes_id', 'acara', 'klien', 'lokasi', 'kontak', 'layanan', 'harga', 'alat', 'foto', 'catatan'], TAIL_JADWAL),
  booking_talent: BASE_JADWAL.concat(['nama_talent', 'peran', 'orkes_id', 'fee', 'kunci', 'catatan'], TAIL_JADWAL),
  rental_jadwal: BASE_JADWAL.concat(['penyewa', 'telepon', 'lokasi', 'items', 'total', 'foto', 'catatan'], TAIL_JADWAL),
  activity_logs: ['id', 'waktu', 'user', 'aksi', 'entitas', 'id_baris', 'nomor', 'request_id', 'detail'],
  arsip_hapus: ['id', 'waktu', 'user', 'sheet', 'id_baris', 'nomor', 'isi_json'],
};

// Definisi entitas. type: text | int | json | enum.
var ENT = {
  orkes: {
    sheet: 'jadwal_orkes', menu: 'orkes', prefix: 'PLANET', format: 'dash', judul: 'acara', label: 'Orkes',
    fields: [
      { n: 'acara', t: 'text', req: true }, { n: 'klien', t: 'text' }, { n: 'lokasi', t: 'text' },
      { n: 'kontak', t: 'text' }, { n: 'pemain', t: 'json' }, { n: 'alat', t: 'json' }, { n: 'catatan', t: 'text', max: 2000 },
    ],
  },
  vl: {
    sheet: 'jadwal_v_l', menu: 'vl', prefix: 'VL', format: 'dash', judul: 'acara', label: 'Videotron & Lighting',
    fields: [
      { n: 'orkes_id', t: 'text' }, { n: 'acara', t: 'text', req: true }, { n: 'klien', t: 'text' },
      { n: 'lokasi', t: 'text' }, { n: 'kontak', t: 'text' },
      { n: 'layanan', t: 'enum', vals: ['lighting', 'videotron', 'keduanya'], def: 'keduanya' },
      { n: 'harga', t: 'int' }, { n: 'alat', t: 'json' }, { n: 'catatan', t: 'text', max: 2000 },
    ],
  },
  talent: {
    sheet: 'booking_talent', menu: 'talent', prefix: 'BOOK', format: 'dash', judul: 'nama_talent', label: 'Booking talent',
    fields: [
      { n: 'nama_talent', t: 'text', req: true },
      { n: 'peran', t: 'enum', vals: ['MC', 'Artis', 'Lainnya'], def: 'Artis' },
      { n: 'orkes_id', t: 'text' }, { n: 'fee', t: 'int' },
      { n: 'kunci', t: 'enum', vals: ['0', '1'], def: '0' }, { n: 'catatan', t: 'text', max: 2000 },
    ],
  },
  rental: {
    sheet: 'rental_jadwal', menu: 'sewa', prefix: 'RP', format: 'slash', judul: 'penyewa', label: 'Sewa',
    fields: [
      { n: 'penyewa', t: 'text', req: true }, { n: 'telepon', t: 'text' }, { n: 'lokasi', t: 'text' },
      { n: 'items', t: 'json' }, { n: 'catatan', t: 'text', max: 2000 },
    ],
    defWaktu: 'seharian',
  },
};
