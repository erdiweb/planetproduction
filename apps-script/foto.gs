// Foto nota privat. File Drive tidak pernah dibagikan; browser hanya menerima
// isi foto lewat API dengan token 5 menit yang terikat ke user dan foto.

var FOTO_ENT = { vl: 'nota', rental: 'sewa' };

function cekGambar_(b64, mime, maks) {
  if (['image/jpeg', 'image/png', 'image/webp'].indexOf(mime) < 0) fail_('INVALID', 'Hanya JPEG, PNG, atau WebP.');
  if (typeof b64 !== 'string' || !b64) fail_('INVALID', 'Foto kosong.');
  if (b64.length > Math.ceil(maks / 3) * 4 + 4) fail_('INVALID', 'Foto terlalu besar.');
  var bytes = Utilities.base64Decode(b64);
  var b = function (i) { return bytes[i] < 0 ? bytes[i] + 256 : bytes[i]; };
  var cocok =
    (mime === 'image/jpeg' && b(0) === 0xff && b(1) === 0xd8 && b(2) === 0xff) ||
    (mime === 'image/png' && b(0) === 0x89 && b(1) === 0x50 && b(2) === 0x4e && b(3) === 0x47) ||
    (mime === 'image/webp' && b(0) === 0x52 && b(1) === 0x49 && b(2) === 0x46 && b(3) === 0x46 && b(8) === 0x57 && b(9) === 0x45 && b(10) === 0x42 && b(11) === 0x50);
  if (!cocok) fail_('INVALID', 'Isi berkas bukan gambar ' + mime + '.');
}

function entFoto_(p) {
  var k = String(p.entitas || '');
  if (!FOTO_ENT[k]) fail_('INVALID', 'Foto hanya untuk VL atau Sewa.');
  return k;
}

function cmdFotoUnggah_(ctx, p) {
  var k = entFoto_(p);
  butuh_(ctx, FOTO_ENT[k], true);
  var row = ambil_(k, String(p.id));
  if ((row.foto || []).length >= MAKS_FOTO_PER_NOTA) fail_('INVALID', 'Maksimal ' + MAKS_FOTO_PER_NOTA + ' foto per nota.');
  cekGambar_(p.full, p.mime, MAKS_FOTO_BYTE);
  cekGambar_(p.thumb, p.mime, MAKS_THUMB_BYTE);
  var fid = uuid_();
  var ext = p.mime === 'image/png' ? 'png' : p.mime === 'image/webp' ? 'webp' : 'jpg';
  var dasar = String(row.nomor).replace(/[^A-Za-z0-9-]/g, '-') + '_' + fid.slice(0, 8);
  var rec = {
    id: fid,
    mime: p.mime,
    full: files_().create(dasar + '.' + ext, p.mime, p.full),
    thumb: files_().create(dasar + '_thumb.' + ext, p.mime, p.thumb),
    oleh: ctx.user.username,
    waktu: stamp_(),
  };
  // Baca ulang baris di dalam kunci, lalu tambahkan foto.
  row = ambil_(k, String(p.id));
  row.foto = (row.foto || []).concat([rec]);
  cap_(ctx, row, false);
  db_().update(ENT[k].sheet, 'id', row.id, keDb_(row));
  log_(ctx, 'foto_unggah', k, row.id, row.nomor, fid);
  return { foto: { id: fid, mime: rec.mime, oleh: rec.oleh, waktu: rec.waktu }, token: buatTokenFoto_(ctx, rec), versi: row.versi };
}

function buatTokenFoto_(ctx, rec) {
  var token = randomToken_();
  CacheService.getScriptCache().put('ft:' + token, jsonStr_({ user: ctx.user.id, full: rec.full, thumb: rec.thumb, mime: rec.mime }), FOTO_TOKEN_DETIK);
  return token;
}

function cariFoto_(k, id, fotoId) {
  var row = ambil_(k, String(id));
  var rec = (row.foto || []).filter(function (f) { return f.id === fotoId; })[0];
  if (!rec) fail_('TIDAK_ADA', 'Foto tidak ditemukan.');
  return { row: row, rec: rec };
}

function cmdFotoToken_(ctx, p) {
  var k = entFoto_(p);
  butuh_(ctx, 'nota', false);
  var f = cariFoto_(k, p.id, String(p.foto_id));
  return { token: buatTokenFoto_(ctx, f.rec), berlaku_detik: FOTO_TOKEN_DETIK };
}

function cmdFoto_(ctx, p) {
  butuh_(ctx, 'nota', false);
  var raw = CacheService.getScriptCache().get('ft:' + String(p.token || ''));
  if (!raw) fail_('FOTO_TOKEN', 'Token foto tidak berlaku. Buka ulang fotonya.');
  var t = JSON.parse(raw);
  if (t.user !== ctx.user.id) fail_('FOTO_TOKEN', 'Token foto bukan milik akun ini.');
  var isi = files_().read(p.varian === 'full' ? t.full : t.thumb);
  return { mime: isi.mime || t.mime, base64: isi.base64 };
}

function cmdFotoHapus_(ctx, p) {
  var k = entFoto_(p);
  butuh_(ctx, FOTO_ENT[k], true);
  var f = cariFoto_(k, p.id, String(p.foto_id));
  files_().archive(f.rec.full);
  files_().archive(f.rec.thumb);
  f.row.foto = f.row.foto.filter(function (x) { return x.id !== f.rec.id; });
  cap_(ctx, f.row, false);
  db_().update(ENT[k].sheet, 'id', f.row.id, keDb_(f.row));
  log_(ctx, 'foto_hapus', k, f.row.id, f.row.nomor, f.rec.id);
  return { versi: f.row.versi };
}
