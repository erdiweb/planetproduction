// Data contoh untuk staging. Hanya jalan bila Script Property ENV = dev.
// Semua akun contoh memakai password: planet123

var FOTO_CONTOH_ = 'iVBORw0KGgoAAAANSUhEUgAAAPAAAACWCAIAAABvmpKCAAAE0UlEQVR4nO3bO0gjWwCH8clVItrERgu3Fx9dUklCTEy0ESxsLK0ELeysBWtrsVB8NGIRFEHEt9fCRxXSKVoqglVsYkwgnFsMdwjOGL2ul03++X7VzGzOmbPwkR3dMz5jjAWo+OtPLwD4SQQNKQQNKY3lJz6f70+tA/i28p8D+YaGlEb3JX7vgVrhfqbgGxpSCBpSCBpSCBpSCBpSCBpSCBpSCBpSCBpSCBpSfjfo5ubmeDzunLa2ttoHq6uroVCor68vFAqtr69blrW9vR2LxWKxWGNjo32QSqUsy1peXm5qanp+fi6fdmlpKRgM9vf3Dw8PPzw8fDTnRwvwvJfncGfBnqeoPaaM+8qnAoFAJBI5OztzTo0x+/v74XA4m80aY7LZbDgcPjo6Kh9SPsPIyMjMzMzKyopz5fDwMB6Pv76+GmP29vYGBgYqzOm5APe9Kgz3/DxqgkfDlf/4U4FA4OTkJBqNOqfGmEQicXl56Xzm4uIimUyWD3GOc7lcIpG4vb0dHR11Lg4NDV1dXTmnExMTxWLxozk9F+C+V4Xhnp9HTfhfgjbGRKPR09NT57SjoyOfzzufyefzHR0d74bYtra25ufnjTHBYLBQKNgXf/369fb29u5GH83puQD3vSoP91wbqp+7WI/to98wNzc3Oztb/iz77qnmo1cHdnZ2MplMKpV6eno6Pz8fHBy0LKtUKn16x3dzVl5AheHFYjEWiznXi8XiF2dAdfqZ33LEYrGGhobT01P7tKenJ51OO3+aTqd7e3vdo0ql0t3dXSaTub6+Xltb293dta93dnZmMhn72BgzPj7+6ZzvFuD20XC/3/93Gb/f/5//8qgqlb/AP+X8G31+fh6JROzTg4ODcDj88vJi/v0J7Pj42HPI5OSkfZzL5bq6uuzjzc3NZDJpP3VsbGyMjY1VmNNzAe57fTr83edRE9zF/swjh2VZ0WjU7/cXCgXLsoaGhh4fH+PxeFNTU7FYnJ6eTiQS7iE7OzsDAwP2cUtLS3t7+83NTXd399jY2P39fSgUamtra29vX1hY+Mqc5Qtw++KSUOt8puyFK/ux0vAKFmqEu1j+pxBSCBpSCBpSCBpSCBpSCBpSCBpSCBpSCBpSCBpSCBpSCBpSCBpSCBpSfms/9OLi4k+tAyg3NTX1vYHsh0YNYz80xBE0pBA0pBA0pBA0pBA0pBA0pBA0pBA0pBA0pBA0pBA0pLDbDtWI3XaoR+y2gziChhSChhSChhSChhSChhSChhSChhSChhSChhSChhSChhR226EasdsO9YjddhBH0JBC0JBC0JBC0JBC0JBC0JBC0JBC0JBC0JBC0JBC0JDCbjtUI3bboR6x2w7iCBpSCBpSCBpSCBpSCBpSCBpSCBpSCBpSCBpSCBpSCBpS2G2HasRuO9QjdttBHEFDCkFDCkFDCkFDCkFDCkFDCkFDCkFDCkFDCkFDCkFDCrvtUI3YbYd6xG47iCNoSCFoSCFoSCFoSCFoSCFoSCFoSCFoSCFoSCFoSCFoSGG3HaoRu+1Qj9htB3EEDSkEDSkEDSkEDSkEDSkEDSkEDSkEDSkEDSkEDSkEDSkEDSkEDSkEDSkEDSkEDSkEDSke7xTar7UAtYhvaEjx8UoslPANDSkEDSkEDSn/ACDfRcv6dRmfAAAAAElFTkSuQmCC';

function seedDev() {
  if (propOpt_('ENV', '') !== 'dev') throw new Error('seedDev hanya untuk ENV=dev.');
  var d = db_();
  if (d.all('users').length) throw new Error('Sheet sudah berisi akun. Seed hanya untuk spreadsheet kosong.');
  var admin = { user: { username: 'seed', role: 'admin', id: 'seed' } };
  var hari = today_();
  var tgl = function (n) { return addDays_(hari, n); };

  [['admin', 'Admin', 'admin'], ['aan', 'Aan', 'editor_orkes'], ['erdy', 'Erdy', 'editor_vl'], ['crew', 'Crew', 'crew']].forEach(function (u) {
    var salt = randomToken_().slice(0, 32);
    d.insert('users', { id: uuid_(), username: u[0], nama: u[1], role: u[2], status: 'Aktif', salt: salt, password_hash: hashPassword_(salt, 'planet123'), must_change_password: '0', dibuat: stamp_(), diubah: stamp_() });
  });

  var alatNama = [['Moving head beam', 'lighting', 8], ['Par LED', 'lighting', 24], ['Smoke machine', 'lighting', 2], ['Sound system 10K', 'sound', 1], ['Mixer digital', 'sound', 2], ['Wireless mic', 'sound', 6], ['LED P3.9 (m2)', 'videotron', 24], ['Processor videotron', 'videotron', 2], ['Truss 6 m', 'rigging', 10], ['Chain hoist', 'rigging', 4], ['Kamera', 'shooting', 3], ['Drone', 'shooting', '']];
  var alat = alatNama.map(function (a) {
    var r = { id: uuid_(), nama: a[0], kategori: a[1], jumlah_stok: a[2], aktif: '1', versi: 0 };
    cap_(admin, r, true);
    d.insert('alat', keDb_(r));
    return r;
  });

  var orang = ['Rina', 'Dewi', 'Bayu', 'Sari', 'Andi', 'Tono', 'Lia', 'Fajar', 'Maya', 'Rudi', 'Nina', 'Agus', 'Wati', 'Hendra', 'Yuni', 'Dodi', 'Putri', 'Eko', 'Sinta', 'Joko'];
  var lokasi = ['Gedung Serbaguna', 'Lapangan Desa', 'Hotel Grand', 'Balai Kota', 'Taman Kota'];
  var waktu = ['malam', 'siang', 'seharian'];
  var buat = function (k, row, tahun) {
    var ent = ENT[k];
    row.id = uuid_();
    row.nomor = nomor_(ent, tahun);
    row.timpa_alasan = '';
    row.versi = 0;
    cap_(admin, row, true);
    d.insert(ent.sheet, keDb_(row));
    return row;
  };
  var orkes = [];
  for (var i = 0; i < 40; i++) {
    var off = -80 + i * 4;
    var r = {
      tanggal_mulai: tgl(off), tanggal_selesai: tgl(off + (i % 8 === 3 ? 2 : 0)), waktu: waktu[i % 3],
      status: i % 13 === 5 ? 'batal' : i % 2 ? 'fix' : 'rencana',
      acara: ['Pernikahan', 'Khitanan', 'Ulang tahun', 'Pentas seni', 'Dies natalis'][i % 5] + ' ' + (i + 1),
      klien: 'Klien ' + (i + 1), lokasi: lokasi[i % 5], kontak: '08123' + (100000 + i),
      pemain: [orang[i % 20], orang[(i + 7) % 20], orang[(i + 13) % 20]],
      alat: [{ alat_id: alat[3].id, jumlah: 1 }], catatan: '',
      panggung: '8x6 m', sound: '10K', lighting: i % 3 ? 'Par LED 12' : '', pagar: '', drum: 'Ada', shooting: '', led: i % 4 ? '' : 'LED 4x3',
    };
    orkes.push(buat('orkes', r));
  }
  buat('orkes', {
    tanggal_mulai: (tahun_() - 1) + '-12-28', tanggal_selesai: (tahun_() - 1) + '-12-28', waktu: 'malam', status: 'fix',
    acara: 'Malam tahun baru (tahun lalu)', klien: 'Klien lama', lokasi: 'Alun-alun', kontak: '', pemain: ['Rina'], alat: [], catatan: '',
    panggung: '', sound: '', lighting: '', pagar: '', drum: '', shooting: '', led: '',
  }, tahun_() - 1);

  var vls = [];
  for (var v = 0; v < 15; v++) {
    var o = orkes[v * 2 + 1];
    vls.push(buat('vl', {
      tanggal_mulai: o.tanggal_mulai, tanggal_selesai: o.tanggal_selesai, waktu: o.waktu, status: o.status,
      orkes_id: v % 3 ? o.id : '', acara: o.acara, klien: o.klien, lokasi: o.lokasi, kontak: o.kontak,
      layanan: ['lighting', 'videotron', 'keduanya'][v % 3], harga: 2500000 + v * 250000,
      alat: [{ alat_id: alat[0].id, jumlah: 4 }, { alat_id: alat[6].id, jumlah: 12 }], foto: [], catatan: '',
    }));
  }

  for (var t = 0; t < 20; t++) {
    var ok = orkes[t * 2];
    buat('talent', {
      tanggal_mulai: ok.tanggal_mulai, tanggal_selesai: ok.tanggal_selesai, waktu: ok.waktu, status: ok.status,
      nama_talent: 'MC ' + ['Budi', 'Citra', 'Dimas', 'Elsa'][t % 4], peran: t % 2 ? 'MC' : 'Artis', orkes_id: ok.id, fee: 750000 + t * 50000, kunci: '0', catatan: '',
    });
  }
  for (var kk = 0; kk < 10; kk++) {
    buat('talent', {
      tanggal_mulai: tgl(-78 + kk * 16), tanggal_selesai: tgl(-78 + kk * 16), waktu: 'seharian', status: 'rencana',
      nama_talent: 'Artis ' + ['Bunga', 'Melati', 'Mawar'][kk % 3], peran: 'Artis', orkes_id: '', fee: 0, kunci: '1', catatan: 'Kunci tanggal',
    });
  }

  for (var s = 0; s < 20; s++) {
    var mulai = tgl(-85 + s * 9);
    var items = [
      { alat_id: alat[1].id, kategori: 'lighting', keterangan: 'Par LED', jumlah: 6, harga: 75000 },
      { alat_id: '', kategori: 'rigging', keterangan: 'Tenaga pasang', jumlah: 1, harga: 300000 },
    ];
    buat('rental', {
      tanggal_mulai: mulai, tanggal_selesai: s % 4 === 1 ? addDays_(mulai, 2) : mulai, waktu: 'seharian', status: s % 9 === 4 ? 'batal' : 'fix',
      penyewa: 'Penyewa ' + (s + 1), telepon: '0813' + (200000 + s), lokasi: lokasi[s % 5],
      items: items, total: items.reduce(function (a, it) { return a + it.jumlah * it.harga; }, 0), foto: [], catatan: '',
    });
  }

  for (var f = 0; f < 5; f++) {
    var row = vls[f];
    var full = files_().create('contoh-' + f + '.png', 'image/png', FOTO_CONTOH_);
    var thumb = files_().create('contoh-' + f + '_thumb.png', 'image/png', FOTO_CONTOH_);
    row.foto = [{ id: uuid_(), mime: 'image/png', full: full, thumb: thumb, oleh: 'seed', waktu: stamp_() }];
    d.update('jadwal_v_l', 'id', row.id, keDb_(row));
  }
  console.log('Seed selesai. Akun: admin, aan, erdy, crew. Password: planet123');
}
