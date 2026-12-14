// Ringkasan, bootstrap, rekap artis, dan log.

function cmdBootstrap_(ctx) {
  var saran = { klien: {}, lokasi: {}, pemain: {}, talent: {}, penyewa: {} };
  var tambah = function (k, v) { if (v) saran[k][v] = true; };
  var lihat = function (k) { return bisa_(ctx, ENT[k].menu, false) ? semuaBaris_(k) : []; };
  lihat('orkes').forEach(function (r) {
    tambah('klien', r.klien); tambah('lokasi', r.lokasi);
    (r.pemain || []).forEach(function (n) { tambah('pemain', n); });
  });
  lihat('vl').forEach(function (r) { tambah('klien', r.klien); tambah('lokasi', r.lokasi); });
  lihat('talent').forEach(function (r) { tambah('talent', r.nama_talent); });
  lihat('rental').forEach(function (r) { tambah('penyewa', r.penyewa); tambah('lokasi', r.lokasi); });
  var keArr = function (o) { return Object.keys(o).sort().slice(0, 500); };
  return {
    user: userPublik_(ctx.user),
    hak: hakMap_(ctx.user.role),
    alat: bisa_(ctx, 'alat', false) ? cmdAlatDaftar_(ctx) : [],
    saran: { klien: keArr(saran.klien), lokasi: keArr(saran.lokasi), pemain: keArr(saran.pemain), talent: keArr(saran.talent), penyewa: keArr(saran.penyewa) },
    hari_ini: today_(),
    versi_skema: APP_VERSI_SKEMA,
  };
}

function cmdRingkasan_(ctx) {
  var mulai = today_();
  var sampai = addDays_(mulai, 6);
  var hari = [];
  for (var i = 0; i < 7; i++) hari.push({ tanggal: addDays_(mulai, i), item: [] });
  var batal = [];
  var timpa = [];
  ['orkes', 'vl', 'talent', 'rental'].forEach(function (k) {
    if (!bisa_(ctx, ENT[k].menu, false)) return;
    semuaBaris_(k).forEach(function (r) {
      var ringkas = { jenis: k, id: r.id, nomor: r.nomor, judul: r[ENT[k].judul], waktu: r.waktu, status: r.status, lokasi: r.lokasi || '', tanggal_mulai: r.tanggal_mulai, tanggal_selesai: r.tanggal_selesai };
      if (r.status === 'batal') {
        if (r.tanggal_selesai >= mulai) batal.push(ringkas);
        return;
      }
      if (r.timpa_alasan) timpa.push(Object.assign({ alasan: r.timpa_alasan }, ringkas));
      if (r.tanggal_selesai < mulai || r.tanggal_mulai > sampai) return;
      hari.forEach(function (h) {
        if (r.tanggal_mulai <= h.tanggal && h.tanggal <= r.tanggal_selesai) h.item.push(ringkas);
      });
    });
  });
  var urut = function (a, b) { return a.tanggal_mulai.localeCompare(b.tanggal_mulai); };
  return { mulai: mulai, sampai: sampai, hari: hari, batal: batal.sort(urut).slice(0, 20), timpa: timpa.sort(urut) };
}

function cmdArtis_(ctx, p) {
  butuh_(ctx, 'artis', false);
  var talent = semuaBaris_('talent');
  var orkes = semuaBaris_('orkes');
  var orkesById = {};
  orkes.forEach(function (o) { orkesById[o.id] = o; });
  if (!p.nama) {
    var m = {};
    var hari = today_();
    var catat = function (nama, jenis, r) {
      var k = nama.toLowerCase();
      var e = m[k] || (m[k] = { nama: nama, talent: 0, orkes: 0, berikutnya: '' });
      e[jenis]++;
      if (r.status !== 'batal' && r.tanggal_selesai >= hari && (!e.berikutnya || r.tanggal_mulai < e.berikutnya)) e.berikutnya = r.tanggal_mulai;
    };
    talent.forEach(function (r) { if (r.status !== 'batal') catat(r.nama_talent, 'talent', r); });
    orkes.forEach(function (r) { if (r.status !== 'batal') (r.pemain || []).forEach(function (n) { catat(n, 'orkes', r); }); });
    return Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return a.nama.localeCompare(b.nama); });
  }
  var nama = String(p.nama).toLowerCase();
  var out = [];
  talent.forEach(function (r) {
    if (String(r.nama_talent).toLowerCase() !== nama) return;
    var o = orkesById[r.orkes_id];
    out.push({ jenis: 'talent', id: r.id, nomor: r.nomor, tanggal_mulai: r.tanggal_mulai, tanggal_selesai: r.tanggal_selesai, waktu: r.waktu, status: r.status, judul: o ? o.acara : r.kunci === '1' ? 'Kunci tanggal' : '-', lokasi: o ? o.lokasi : '', peran: r.peran });
  });
  orkes.forEach(function (r) {
    if (!(r.pemain || []).some(function (n) { return n.toLowerCase() === nama; })) return;
    out.push({ jenis: 'orkes', id: r.id, nomor: r.nomor, tanggal_mulai: r.tanggal_mulai, tanggal_selesai: r.tanggal_selesai, waktu: r.waktu, status: r.status, judul: r.acara, lokasi: r.lokasi, peran: 'Pemain' });
  });
  return out.sort(function (a, b) { return a.tanggal_mulai.localeCompare(b.tanggal_mulai); });
}

function cmdLog_(ctx, p) {
  butuh_(ctx, 'log', false);
  var q = String(p.q || '').toLowerCase();
  var rows = db_().all('activity_logs').map(dariDb_).filter(function (r) {
    return !q || [r.user, r.aksi, r.entitas, r.nomor, r.detail].join(' ').toLowerCase().indexOf(q) >= 0;
  });
  rows.sort(function (a, b) { return b.waktu.localeCompare(a.waktu); });
  return rows.slice(0, Math.min(Number(p.batas) || 300, 1000));
}
