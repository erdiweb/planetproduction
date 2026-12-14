// Pemeriksaan rutin. Hasil dicatat di activity_logs dengan user "sistem".

var CTX_SISTEM_ = { user: { username: 'sistem', role: 'admin', id: 'sistem' } };

function cekFotoPublik_() {
  var ids = files_().publicFiles();
  ids.forEach(function (id) { files_().makePrivate(id); });
  if (ids.length) log_(CTX_SISTEM_, 'foto_publik_diperbaiki', 'foto', '', '', ids);
  return ids;
}

function cekDataYatim_() {
  var orkes = {};
  semuaBaris_('orkes').forEach(function (o) { orkes[o.id] = true; });
  var yatim = [];
  ['vl', 'talent'].forEach(function (k) {
    semuaBaris_(k).forEach(function (r) {
      if (r.orkes_id && !orkes[r.orkes_id]) yatim.push(k + ' ' + r.nomor);
    });
  });
  var alat = {};
  semuaAlat_().forEach(function (a) { alat[a.id] = true; });
  ['orkes', 'vl', 'rental'].forEach(function (k) {
    semuaBaris_(k).forEach(function (r) {
      Object.keys(kebutuhanAlat_(k, r)).forEach(function (id) { if (!alat[id]) yatim.push(k + ' ' + r.nomor + ' alat ' + id); });
    });
  });
  if (yatim.length) log_(CTX_SISTEM_, 'data_yatim', '', '', '', yatim);
  return yatim;
}

function bersihkanSesi_() {
  var d = db_();
  var s = stamp_();
  d.all('sessions').forEach(function (r) { if (String(r.kedaluwarsa) < s) d.remove('sessions', 'token_hash', r.token_hash); });
}

function cekHarian() {
  cekFotoPublik_();
  bersihkanSesi_();
}

function cekMingguan() {
  cekDataYatim_();
}
