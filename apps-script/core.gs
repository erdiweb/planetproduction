// Mesin umum untuk orkes, VL, talent, dan sewa: validasi, bentrok, nomor,
// versi, arsip hapus. Semua tulis lewat sini.

var KATEGORI_ALAT = ['lighting', 'sound', 'videotron', 'rigging', 'shooting', 'lainnya'];
var JSON_FIELDS = ['pemain', 'alat', 'items', 'foto'];
var MAKS_RENTANG_HARI = 120;

// ---- Konversi baris sheet <-> objek API ----

function dariDb_(row) {
  var o = {};
  Object.keys(row).forEach(function (k) {
    var v = row[k];
    if (JSON_FIELDS.indexOf(k) >= 0) o[k] = jsonCell_(v, []);
    else if (KOLOM_ANGKA.indexOf(k) >= 0) o[k] = v === '' || v === null ? '' : Number(v);
    else o[k] = v === null || v === undefined ? '' : String(v);
  });
  if (o.versi === '' || o.versi === undefined) o.versi = 0;
  return o;
}

function keDb_(obj) {
  var o = {};
  Object.keys(obj).forEach(function (k) {
    o[k] = JSON_FIELDS.indexOf(k) >= 0 ? jsonStr_(obj[k]) : obj[k];
  });
  return o;
}

function semuaBaris_(entKey) {
  return db_().all(ENT[entKey].sheet).map(dariDb_);
}

// Bentuk yang dikirim ke klien: tanpa ID berkas Drive, dan foto disembunyikan
// untuk akun tanpa hak baca Nota.
function keluar_(ctx, entKey, row) {
  var o = JSON.parse(JSON.stringify(row));
  if (o.foto !== undefined) {
    o.foto = bisa_(ctx, 'nota', false)
      ? (o.foto || []).map(function (f) { return { id: f.id, mime: f.mime, oleh: f.oleh, waktu: f.waktu }; })
      : [];
  }
  return o;
}

// ---- Tanggal dan slot ----

function rentangTumpang_(a, b) {
  return a.tanggal_mulai <= b.tanggal_selesai && b.tanggal_mulai <= a.tanggal_selesai;
}

function slotSama_(a, b) {
  return a.waktu === b.waktu || a.waktu === 'seharian' || b.waktu === 'seharian';
}

function bentrokJadwal_(a, b) {
  return rentangTumpang_(a, b) && slotSama_(a, b);
}

function rentangTeks_(r) {
  return r.tanggal_mulai === r.tanggal_selesai ? r.tanggal_mulai : r.tanggal_mulai + ' s/d ' + r.tanggal_selesai;
}

function terkait_(ka, a, kb, b) {
  if (ka === 'orkes' && b.orkes_id && b.orkes_id === a.id) return true;
  if (kb === 'orkes' && a.orkes_id && a.orkes_id === b.id) return true;
  return !!a.orkes_id && a.orkes_id === b.orkes_id;
}

// ---- Penomoran ----

function nomor_(ent, tahun) {
  var thn = tahun || tahun_();
  var kunci = ent.prefix + '-' + thn;
  var d = db_();
  var r = d.all('counters').filter(function (k) { return k.kunci === kunci; })[0];
  var n = (r ? Number(r.nilai) : 0) + 1;
  if (r) d.update('counters', 'kunci', kunci, { nilai: String(n) });
  else d.insert('counters', { kunci: kunci, nilai: String(n) });
  var urut = ('0000' + n).slice(-4);
  return ent.format === 'slash' ? ent.prefix + '/' + thn + '/' + urut : ent.prefix + '-' + thn + '-' + urut;
}

// ---- Validasi input ----

function alatMap_() {
  var m = {};
  semuaAlat_().forEach(function (a) { m[a.id] = a; });
  return m;
}

function semuaAlat_() {
  return db_().all('alat').map(dariDb_);
}

function cekAlatDipakai_(list, am) {
  var out = [];
  var lihat = {};
  (Array.isArray(list) ? list : []).slice(0, 30).forEach(function (x) {
    var id = bersih_(x && x.alat_id, 60);
    var jml = Math.floor(Number(x && x.jumlah));
    if (!id) return;
    if (!am[id] || am[id].aktif === '0') fail_('INVALID', 'Alat tidak ditemukan atau sudah nonaktif.');
    if (!(jml >= 1) || jml > 9999) fail_('INVALID', 'Jumlah alat harus angka 1 atau lebih.');
    if (lihat[id]) fail_('INVALID', 'Alat "' + am[id].nama + '" tercatat dua kali. Gabungkan jumlahnya.');
    lihat[id] = true;
    out.push({ alat_id: id, jumlah: jml });
  });
  return out;
}

function nilaiField_(f, v, am) {
  if (f.t === 'text') {
    var s = bersih_(v, f.max || 300);
    if (f.req && !s) fail_('INVALID', 'Kolom ' + f.n + ' wajib diisi.');
    return s;
  }
  if (f.t === 'int') return rupiah_(v);
  if (f.t === 'enum') {
    var e = String(v === undefined || v === '' ? f.def : v);
    if (f.vals.indexOf(e) < 0) fail_('INVALID', 'Nilai ' + f.n + ' tidak dikenal.');
    return e;
  }
  if (f.n === 'pemain') {
    var seen = {};
    return (Array.isArray(v) ? v : []).slice(0, 40).map(function (x) { return bersih_(x, 80); }).filter(function (x) {
      var k = x.toLowerCase();
      if (!x || seen[k]) return false;
      seen[k] = true;
      return true;
    });
  }
  if (f.n === 'alat') return cekAlatDipakai_(v, am);
  if (f.n === 'items') {
    var arr = Array.isArray(v) ? v : [];
    if (arr.length > MAKS_ITEM_SEWA) fail_('INVALID', 'Maksimal ' + MAKS_ITEM_SEWA + ' item sewa.');
    var pakai = {};
    return arr.map(function (it) {
      var o = {
        alat_id: bersih_(it.alat_id, 60),
        kategori: KATEGORI_ALAT.indexOf(it.kategori) >= 0 ? it.kategori : 'lainnya',
        keterangan: bersih_(it.keterangan, 200),
        jumlah: Math.max(0, Math.floor(Number(it.jumlah) || 0)),
        harga: rupiah_(it.harga),
      };
      if (o.alat_id) {
        var a = am[o.alat_id];
        if (!a || a.aktif === '0') fail_('INVALID', 'Alat pada item sewa tidak ditemukan atau nonaktif.');
        if (o.jumlah < 1) fail_('INVALID', 'Jumlah alat "' + a.nama + '" harus 1 atau lebih.');
        if (pakai[o.alat_id]) fail_('INVALID', 'Alat "' + a.nama + '" tercatat dua kali. Gabungkan jumlahnya.');
        pakai[o.alat_id] = true;
        if (!o.keterangan) o.keterangan = a.nama;
      }
      return o;
    });
  }
  return v;
}

// Gabungkan payload dengan baris lama. Hanya field yang dikenal yang diambil.
function susunBaris_(ent, p, lama) {
  var am = alatMap_();
  var row = lama ? JSON.parse(JSON.stringify(lama)) : {
    id: '', nomor: '', status: 'rencana', waktu: ent.defWaktu || 'malam', timpa_alasan: '', versi: 0, foto: [],
  };
  BASE_JADWAL.slice(2).forEach(function (k) {
    if (p[k] !== undefined) row[k] = String(p[k]);
  });
  ent.fields.forEach(function (f) {
    if (p[f.n] !== undefined || !lama) row[f.n] = nilaiField_(f, p[f.n], am);
    else if (f.req && !row[f.n]) fail_('INVALID', 'Kolom ' + f.n + ' wajib diisi.');
  });
  if (!isoOk_(row.tanggal_mulai)) fail_('INVALID', 'Tanggal mulai tidak valid (format YYYY-MM-DD).');
  if (!isoOk_(row.tanggal_selesai)) row.tanggal_selesai = row.tanggal_mulai;
  if (row.tanggal_selesai < row.tanggal_mulai) fail_('INVALID', 'Tanggal selesai tidak boleh sebelum tanggal mulai.');
  if (addDays_(row.tanggal_mulai, MAKS_RENTANG_HARI) < row.tanggal_selesai) fail_('INVALID', 'Rentang tanggal maksimal ' + MAKS_RENTANG_HARI + ' hari.');
  if (WAKTU.indexOf(row.waktu) < 0) fail_('INVALID', 'Waktu harus siang, malam, atau seharian.');
  if (STATUS.indexOf(row.status) < 0) fail_('INVALID', 'Status harus rencana, fix, atau batal.');
  if (ent === ENT.rental) {
    row.total = row.items.reduce(function (s, it) { return s + it.jumlah * it.harga; }, 0);
  }
  return row;
}

// ---- Cek bentrok ----

function kebutuhanAlat_(entKey, row) {
  var m = {};
  if (entKey === 'rental') {
    (row.items || []).forEach(function (it) { if (it.alat_id) m[it.alat_id] = (m[it.alat_id] || 0) + it.jumlah; });
  } else if (entKey === 'orkes' || entKey === 'vl') {
    (row.alat || []).forEach(function (x) { m[x.alat_id] = (m[x.alat_id] || 0) + x.jumlah; });
  }
  return m;
}

function judulLawan_(ek, r) {
  var j = r[ENT[ek].judul] || '';
  return '"' + j + '" (' + r.nomor + ', ' + rentangTeks_(r) + ', ' + r.waktu + ')';
}

// Mengembalikan daftar bentrok: [{jenis, pesan, lawan_id}]. Baris batal tidak ikut.
function bentrok_(entKey, row, cache) {
  var hasil = [];
  if (row.status === 'batal') return hasil;
  cache = cache || {};
  var muat = function (k) { return cache[k] || (cache[k] = semuaBaris_(k)); };

  if (entKey === 'talent') {
    var nama = String(row.nama_talent).toLowerCase();
    muat('talent').forEach(function (o) {
      if (o.id === row.id || o.status === 'batal') return;
      if (String(o.nama_talent).toLowerCase() === nama && bentrokJadwal_(row, o)) {
        hasil.push({ jenis: 'talent', lawan_id: o.id, pesan: 'Talent "' + row.nama_talent + '" sudah dibooking: ' + judulLawan_('talent', o) + (o.kunci === '1' ? ' [tanggal dikunci]' : '') + '.' });
      }
    });
  }

  if (entKey === 'orkes' && (row.pemain || []).length) {
    var mine = {};
    row.pemain.forEach(function (n) { mine[n.toLowerCase()] = n; });
    muat('orkes').forEach(function (o) {
      if (o.id === row.id || o.status === 'batal' || !bentrokJadwal_(row, o)) return;
      (o.pemain || []).forEach(function (n) {
        if (mine[n.toLowerCase()]) {
          hasil.push({ jenis: 'pemain', lawan_id: o.id, pesan: 'Pemain "' + mine[n.toLowerCase()] + '" sudah main di ' + judulLawan_('orkes', o) + '.' });
        }
      });
    });
  }

  var butuh = kebutuhanAlat_(entKey, row);
  var ids = Object.keys(butuh);
  if (ids.length) {
    var am = alatMap_();
    var terpakai = {};
    var pemakai = {};
    ['orkes', 'vl', 'rental'].forEach(function (k) {
      muat(k).forEach(function (o) {
        if (o.id === row.id && k === entKey) return;
        if (o.status === 'batal' || !bentrokJadwal_(row, o) || terkait_(entKey, row, k, o)) return;
        var kb = kebutuhanAlat_(k, o);
        Object.keys(kb).forEach(function (aid) {
          if (butuh[aid] === undefined) return;
          terpakai[aid] = (terpakai[aid] || 0) + kb[aid];
          (pemakai[aid] = pemakai[aid] || []).push(judulLawan_(k, o));
        });
      });
    });
    ids.forEach(function (aid) {
      var a = am[aid];
      var stok = a && a.jumlah_stok !== '' && Number(a.jumlah_stok) > 0 ? Number(a.jumlah_stok) : 1;
      var pakai = terpakai[aid] || 0;
      if (pakai + butuh[aid] > stok) {
        hasil.push({
          jenis: 'alat', lawan_id: '',
          pesan: 'Alat "' + (a ? a.nama : aid) + '": stok ' + stok + ', sudah terpakai ' + pakai + ', butuh ' + butuh[aid] + ', sisa ' + Math.max(0, stok - pakai) + '. Dipakai di ' + (pemakai[aid] || []).join('; ') + '.',
        });
      }
    });
  }
  return hasil;
}

function putusBentrok_(ctx, p, daftar, row) {
  if (!daftar.length) return;
  var alasan = bersih_(p.timpa_alasan, 300);
  if (alasan) {
    if (ctx.user.role !== 'admin') fail_('DILARANG', 'Hanya admin yang boleh menimpa bentrok.');
    if (alasan.length < 5) fail_('INVALID', 'Alasan menimpa bentrok minimal 5 karakter.');
    row.timpa_alasan = alasan;
    return;
  }
  fail_('BENTROK', daftar[0].pesan + (daftar.length > 1 ? ' (+' + (daftar.length - 1) + ' bentrok lain)' : ''), daftar);
}

// ---- Kunci, request_id, anti timpa ----

function denganKunci_(fn) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
  } catch (e) {
    fail_('SIBUK', 'Server sedang sibuk menyimpan data lain. Coba lagi sebentar.');
  }
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

function cekVersi_(lama, p) {
  if (Number(p.versi) !== Number(lama.versi)) {
    fail_('VERSI', 'Data ini sudah diubah' + (lama.diubah_oleh ? ' oleh ' + lama.diubah_oleh : '') + ' pada ' + String(lama.diubah).replace('T', ' ') + '. Muat ulang lalu ulangi perubahan Anda.');
  }
}

function cap_(ctx, row, baru) {
  row.diubah = stamp_();
  row.diubah_oleh = ctx.user.username;
  row.versi = Number(row.versi || 0) + 1;
  if (baru) {
    row.dibuat = row.diubah;
    row.dibuat_oleh = ctx.user.username;
  }
}

// ---- Operasi per entitas ----

function ambil_(entKey, id) {
  var r = semuaBaris_(entKey).filter(function (x) { return x.id === id; })[0];
  if (!r) fail_('TIDAK_ADA', 'Data tidak ditemukan (mungkin sudah dihapus).');
  return r;
}

function cmdSimpan_(ctx, entKey, p) {
  var ent = ENT[entKey];
  butuh_(ctx, ent.menu, true);
  var d = db_();
  var lama = p.id ? ambil_(entKey, String(p.id)) : null;
  if (lama) cekVersi_(lama, p);
  var row = susunBaris_(ent, p, lama);
  if (entKey === 'talent' && row.orkes_id) ambil_('orkes', row.orkes_id);
  if (entKey === 'vl' && row.orkes_id) ambil_('orkes', row.orkes_id);
  if (!lama) row.id = uuid_();

  var cache = {};
  var daftar = bentrok_(entKey, row, cache);

  // Orkes yang dipindah tanggalnya menggeser VL dan booking talent terkait.
  var anak = [];
  if (entKey === 'orkes' && lama) {
    ['vl', 'talent'].forEach(function (k) {
      semuaBaris_(k).forEach(function (c) {
        if (c.orkes_id !== row.id) return;
        var baru = JSON.parse(JSON.stringify(c));
        baru.tanggal_mulai = row.tanggal_mulai;
        baru.tanggal_selesai = row.tanggal_selesai;
        baru.waktu = row.waktu;
        if (row.status === 'batal') baru.status = 'batal';
        anak.push({ k: k, row: baru, ubah: baru.tanggal_mulai !== c.tanggal_mulai || baru.tanggal_selesai !== c.tanggal_selesai || baru.waktu !== c.waktu || baru.status !== c.status });
        bentrok_(k, baru, cache).forEach(function (b) { daftar.push(b); });
      });
    });
  }
  putusBentrok_(ctx, p, daftar, row);

  cap_(ctx, row, !lama);
  if (!lama) {
    row.nomor = nomor_(ent);
    d.insert(ent.sheet, keDb_(row));
  } else {
    d.update(ent.sheet, 'id', row.id, keDb_(row));
  }
  anak.forEach(function (c) {
    if (!c.ubah) return;
    cap_(ctx, c.row, false);
    d.update(ENT[c.k].sheet, 'id', c.row.id, keDb_(c.row));
    log_(ctx, 'sinkron', c.k, c.row.id, c.row.nomor, 'mengikuti orkes ' + row.nomor);
  });
  log_(ctx, lama ? 'ubah' : 'tambah', entKey, row.id, row.nomor, row.timpa_alasan ? { timpa_alasan: row.timpa_alasan, bentrok: daftar.map(function (b) { return b.pesan; }) } : '');
  return keluar_(ctx, entKey, row);
}

function cmdStatus_(ctx, entKey, p) {
  var ent = ENT[entKey];
  butuh_(ctx, ent.menu, true);
  var lama = ambil_(entKey, String(p.id));
  cekVersi_(lama, p);
  if (STATUS.indexOf(p.status) < 0) fail_('INVALID', 'Status harus rencana, fix, atau batal.');
  // Dari batal ke aktif harus lolos cek bentrok lagi.
  var row = JSON.parse(JSON.stringify(lama));
  row.status = p.status;
  var daftar = bentrok_(entKey, row, {});
  var anak = [];
  if (entKey === 'orkes' && p.status === 'batal') {
    ['vl', 'talent'].forEach(function (k) {
      semuaBaris_(k).forEach(function (c) { if (c.orkes_id === row.id && c.status !== 'batal') anak.push({ k: k, row: c }); });
    });
  }
  putusBentrok_(ctx, p, daftar, row);
  cap_(ctx, row, false);
  db_().update(ent.sheet, 'id', row.id, keDb_(row));
  anak.forEach(function (c) {
    c.row.status = 'batal';
    cap_(ctx, c.row, false);
    db_().update(ENT[c.k].sheet, 'id', c.row.id, keDb_(c.row));
  });
  log_(ctx, 'status', entKey, row.id, row.nomor, lama.status + ' -> ' + p.status);
  return keluar_(ctx, entKey, row);
}

function rowCocok_(ent, r, p) {
  if (p.arsip ? r.status !== 'batal' : r.status === 'batal') return false;
  if (p.status && r.status !== p.status) return false;
  if (p.dari && r.tanggal_selesai < p.dari) return false;
  if (p.sampai && r.tanggal_mulai > p.sampai) return false;
  if (p.layanan && r.layanan !== p.layanan) return false;
  if (p.q) {
    var q = String(p.q).toLowerCase();
    var teks = [r.nomor, r[ent.judul], r.klien, r.lokasi, r.penyewa, r.nama_talent, r.acara].join(' ').toLowerCase();
    if (teks.indexOf(q) < 0) return false;
  }
  return true;
}

function cmdDaftar_(ctx, entKey, p) {
  var ent = ENT[entKey];
  butuh_(ctx, ent.menu, false);
  var arsip = !!p.arsip;
  var rows = semuaBaris_(entKey).filter(function (r) { return rowCocok_(ent, r, p); });
  rows.sort(function (a, b) {
    var c = a.tanggal_mulai.localeCompare(b.tanggal_mulai) || String(a.nomor).localeCompare(String(b.nomor));
    return arsip ? -c : c;
  });
  return rows.map(function (r) { return keluar_(ctx, entKey, r); });
}

function cmdAmbil_(ctx, entKey, p) {
  butuh_(ctx, ENT[entKey].menu, false);
  return keluar_(ctx, entKey, ambil_(entKey, String(p.id)));
}

function dampak_(entKey, row) {
  var h = { talent: 0, vl: 0, rental: 0, foto: (row.foto || []).length };
  if (entKey === 'orkes') {
    semuaBaris_('talent').forEach(function (c) { if (c.orkes_id === row.id) h.talent++; });
    semuaBaris_('vl').forEach(function (c) { if (c.orkes_id === row.id) { h.vl++; h.foto += (c.foto || []).length; } });
  }
  return h;
}

function cmdDampak_(ctx, entKey, p) {
  butuh_(ctx, ENT[entKey].menu, true);
  var r = ambil_(entKey, String(p.id));
  return { nomor: r.nomor, judul: r[ENT[entKey].judul], dampak: dampak_(entKey, r) };
}

function arsipkanDanHapus_(ctx, entKey, row) {
  var ent = ENT[entKey];
  var d = db_();
  var mentah = d.all(ent.sheet).filter(function (x) { return x.id === row.id; })[0];
  d.insert('arsip_hapus', {
    id: uuid_(), waktu: stamp_(), user: ctx.user.username, sheet: ent.sheet, id_baris: row.id,
    nomor: row.nomor || '', isi_json: jsonStr_(mentah || keDb_(row)),
  });
  (row.foto || []).forEach(function (f) {
    files_().archive(f.full);
    files_().archive(f.thumb);
  });
  d.remove(ent.sheet, 'id', row.id);
}

function cmdHapus_(ctx, entKey, p) {
  var ent = ENT[entKey];
  butuh_(ctx, ent.menu, true);
  var row = ambil_(entKey, String(p.id));
  cekVersi_(row, p);
  var h = dampak_(entKey, row);
  if (entKey === 'orkes') {
    ['vl', 'talent'].forEach(function (k) {
      semuaBaris_(k).forEach(function (c) { if (c.orkes_id === row.id) arsipkanDanHapus_(ctx, k, c); });
    });
  }
  arsipkanDanHapus_(ctx, entKey, row);
  log_(ctx, 'hapus', entKey, row.id, row.nomor, h);
  return { dihapus: row.id, dampak: h };
}

// ---- Teknis (bagian dari orkes) + sinkron VL ----

function cmdTeknis_(ctx, p) {
  butuh_(ctx, 'teknis', true);
  var d = db_();
  var row = ambil_('orkes', String(p.id));
  cekVersi_(row, p);
  TEKNIS.forEach(function (k) {
    if (p[k] !== undefined) row[k] = bersih_(p[k], 300);
  });
  cap_(ctx, row, false);
  d.update('jadwal_orkes', 'id', row.id, keDb_(row));

  var perluVl = row.lighting || row.led;
  var vl = semuaBaris_('vl').filter(function (c) { return c.orkes_id === row.id; })[0];
  if (perluVl && row.status !== 'batal') {
    var layanan = row.lighting && row.led ? 'keduanya' : row.lighting ? 'lighting' : 'videotron';
    var salin = { acara: row.acara, klien: row.klien, lokasi: row.lokasi, kontak: row.kontak,
      tanggal_mulai: row.tanggal_mulai, tanggal_selesai: row.tanggal_selesai, waktu: row.waktu, layanan: layanan };
    if (vl) {
      Object.keys(salin).forEach(function (k) { vl[k] = salin[k]; });
      cap_(ctx, vl, false);
      d.update('jadwal_v_l', 'id', vl.id, keDb_(vl));
    } else {
      vl = Object.assign({ id: uuid_(), nomor: nomor_(ENT.vl), status: row.status, orkes_id: row.id, harga: 0, alat: [], foto: [], catatan: '', timpa_alasan: '', versi: 0 }, salin);
      cap_(ctx, vl, true);
      d.insert('jadwal_v_l', keDb_(vl));
      log_(ctx, 'sinkron_vl_baru', 'vl', vl.id, vl.nomor, 'dari teknis ' + row.nomor);
    }
  }
  log_(ctx, 'teknis', 'orkes', row.id, row.nomor, '');
  return { orkes: keluar_(ctx, 'orkes', row), vl: vl ? keluar_(ctx, 'vl', vl) : null };
}

// ---- Alat ----

function cmdAlatSimpan_(ctx, p) {
  butuh_(ctx, 'alat', true);
  var d = db_();
  var nama = bersih_(p.nama, 100);
  if (!nama) fail_('INVALID', 'Nama alat wajib diisi.');
  var kategori = KATEGORI_ALAT.indexOf(p.kategori) >= 0 ? p.kategori : 'lainnya';
  var stok = '';
  if (p.jumlah_stok !== '' && p.jumlah_stok !== null && p.jumlah_stok !== undefined) {
    stok = Math.floor(Number(p.jumlah_stok));
    if (!(stok >= 1) || stok > 100000) fail_('INVALID', 'Stok harus angka 1 atau lebih, atau kosong bila hanya satu.');
  }
  var semua = semuaAlat_();
  if (semua.some(function (a) { return a.id !== p.id && a.nama.toLowerCase() === nama.toLowerCase(); })) {
    fail_('INVALID', 'Alat dengan nama itu sudah ada.');
  }
  var aktif = p.aktif === '0' || p.aktif === false ? '0' : '1';
  var lama = p.id ? semua.filter(function (a) { return a.id === p.id; })[0] : null;
  if (p.id && !lama) fail_('TIDAK_ADA', 'Alat tidak ditemukan.');
  if (lama) cekVersi_(lama, p);
  var row = lama || { id: uuid_(), versi: 0 };
  row.nama = nama;
  row.kategori = kategori;
  row.jumlah_stok = stok;
  row.aktif = aktif;
  cap_(ctx, row, !lama);
  if (lama) d.update('alat', 'id', row.id, keDb_(row));
  else d.insert('alat', keDb_(row));
  log_(ctx, lama ? 'ubah' : 'tambah', 'alat', row.id, '', nama);
  return row;
}

function alatDipakai_(id) {
  var ada = false;
  ['orkes', 'vl', 'rental'].forEach(function (k) {
    semuaBaris_(k).forEach(function (r) {
      if (kebutuhanAlat_(k, r)[id] !== undefined) ada = true;
    });
  });
  return ada;
}

function cmdAlatHapus_(ctx, p) {
  butuh_(ctx, 'alat', true);
  var a = semuaAlat_().filter(function (x) { return x.id === p.id; })[0];
  if (!a) fail_('TIDAK_ADA', 'Alat tidak ditemukan.');
  cekVersi_(a, p);
  if (alatDipakai_(a.id)) {
    a.aktif = '0';
    cap_(ctx, a, false);
    db_().update('alat', 'id', a.id, keDb_(a));
    log_(ctx, 'nonaktif', 'alat', a.id, '', a.nama);
    return { hasil: 'nonaktif', pesan: 'Alat masih tercatat di jadwal, jadi dinonaktifkan (tidak dihapus).' };
  }
  db_().insert('arsip_hapus', { id: uuid_(), waktu: stamp_(), user: ctx.user.username, sheet: 'alat', id_baris: a.id, nomor: '', isi_json: jsonStr_(keDb_(a)) });
  db_().remove('alat', 'id', a.id);
  log_(ctx, 'hapus', 'alat', a.id, '', a.nama);
  return { hasil: 'dihapus' };
}

function cmdAlatDaftar_(ctx) {
  butuh_(ctx, 'alat', false);
  return semuaAlat_().sort(function (a, b) { return a.nama.localeCompare(b.nama); });
}
