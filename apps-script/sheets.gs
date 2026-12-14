// Lapisan penyimpanan: Google Sheets (data) dan Drive (foto).
// Logika bisnis hanya memakai db_() dan files_(), jadi bisa diuji tanpa Google.

function makeSheetDb_() {
  var ss = SpreadsheetApp.openById(prop_('SPREADSHEET_ID'));

  function sh(name) {
    var s = ss.getSheetByName(name);
    if (!s) fail_('SKEMA', 'Sheet "' + name + '" belum ada. Jalankan siapkanSkema() di editor Apps Script.');
    return s;
  }

  function heads(s) {
    return s.getRange(1, 1, 1, s.getLastColumn()).getValues()[0];
  }

  function norm(v, h) {
    if (v instanceof Date) {
      var tgl = h === 'tanggal_mulai' || h === 'tanggal_selesai';
      return Utilities.formatDate(v, TZ, tgl ? 'yyyy-MM-dd' : "yyyy-MM-dd'T'HH:mm:ss");
    }
    return v;
  }

  // Teks yang diawali = + - @ dipaksa jadi teks dengan apostrof supaya tidak
  // dibaca Sheets sebagai rumus. Apostrof tidak ikut terbaca oleh getValues().
  function sel(v) {
    if (v === undefined || v === null) return '';
    if (typeof v === 'string' && /^[=+\-@]/.test(v)) return "'" + v;
    return v;
  }

  function cari(s, keyCol, key) {
    var hs = heads(s);
    var ci = hs.indexOf(keyCol);
    var n = s.getLastRow();
    if (ci < 0 || n < 2) return null;
    var col = s.getRange(2, ci + 1, n - 1, 1).getValues();
    for (var i = 0; i < col.length; i++) if (String(col[i][0]) === String(key)) return { row: i + 2, heads: hs };
    return null;
  }

  return {
    all: function (name) {
      var s = sh(name);
      var n = s.getLastRow();
      if (n < 2) return [];
      var vals = s.getRange(1, 1, n, s.getLastColumn()).getValues();
      var hs = vals[0];
      var out = [];
      for (var r = 1; r < vals.length; r++) {
        var o = {};
        for (var c = 0; c < hs.length; c++) o[hs[c]] = norm(vals[r][c], hs[c]);
        out.push(o);
      }
      return out;
    },
    insert: function (name, obj) {
      var s = sh(name);
      var hs = heads(s);
      s.appendRow(hs.map(function (h) { return sel(obj[h]); }));
    },
    update: function (name, keyCol, key, patch) {
      var s = sh(name);
      var f = cari(s, keyCol, key);
      if (!f) return false;
      var cur = s.getRange(f.row, 1, 1, f.heads.length).getValues()[0];
      var vals = f.heads.map(function (h, i) { return patch[h] === undefined ? sel(cur[i]) : sel(patch[h]); });
      s.getRange(f.row, 1, 1, f.heads.length).setValues([vals]);
      return true;
    },
    remove: function (name, keyCol, key) {
      var s = sh(name);
      var f = cari(s, keyCol, key);
      if (!f) return false;
      s.deleteRow(f.row);
      return true;
    },
    ensure: function (name, headers) {
      var s = ss.getSheetByName(name) || ss.insertSheet(name);
      var last = s.getLastColumn();
      var cur = last > 0 ? s.getRange(1, 1, 1, last).getValues()[0].filter(String) : [];
      var tambah = headers.filter(function (h) { return cur.indexOf(h) < 0; });
      if (tambah.length) {
        s.getRange(1, cur.length + 1, 1, tambah.length).setValues([tambah]);
        s.getRange(1, 1, 1, cur.length + tambah.length).setFontWeight('bold');
        s.setFrozenRows(1);
      }
      var semua = cur.concat(tambah);
      semua.forEach(function (h, i) {
        if (KOLOM_ANGKA.indexOf(h) < 0) s.getRange(1, i + 1, s.getMaxRows(), 1).setNumberFormat('@');
      });
      return tambah;
    },
  };
}

function makeDriveFiles_() {
  var notaFolder = function () { return DriveApp.getFolderById(prop_('NOTA_FOLDER_ID')); };
  var arsipFolder = function () {
    var parent = notaFolder();
    var it = parent.getFoldersByName('Arsip Nota');
    return it.hasNext() ? it.next() : parent.createFolder('Arsip Nota');
  };
  return {
    create: function (name, mime, b64) {
      var blob = Utilities.newBlob(Utilities.base64Decode(b64), mime, name);
      var f = notaFolder().createFile(blob);
      f.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
      return f.getId();
    },
    read: function (id) {
      var f = DriveApp.getFileById(id);
      var blob = f.getBlob();
      return { mime: blob.getContentType(), base64: Utilities.base64Encode(blob.getBytes()) };
    },
    archive: function (id) {
      try {
        DriveApp.getFileById(id).moveTo(arsipFolder());
      } catch (e) {
        // berkas sudah tidak ada; abaikan
      }
    },
    // Berkas di folder nota yang tidak privat. Diperbaiki oleh health.gs.
    publicFiles: function () {
      var out = [];
      var it = notaFolder().getFiles();
      while (it.hasNext()) {
        var f = it.next();
        if (f.getSharingAccess() !== DriveApp.Access.PRIVATE) out.push(f.getId());
      }
      return out;
    },
    makePrivate: function (id) {
      DriveApp.getFileById(id).setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
    },
  };
}
