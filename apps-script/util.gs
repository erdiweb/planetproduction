// Fungsi bantu umum.

var CLOCK_ = null; // untuk uji: fungsi yang mengembalikan Date
var DB_ = null;
var FILES_ = null;

function setBackends_(db, files, clock) {
  DB_ = db;
  FILES_ = files;
  CLOCK_ = clock || null;
}

function db_() {
  if (!DB_) DB_ = makeSheetDb_();
  return DB_;
}

function files_() {
  if (!FILES_) FILES_ = makeDriveFiles_();
  return FILES_;
}

function prop_(key) {
  var v = PropertiesService.getScriptProperties().getProperty(key);
  if (v === null || v === undefined || v === '') fail_('KONFIG', 'Script Property ' + key + ' belum diisi.');
  return v;
}

function propOpt_(key, def) {
  var v = PropertiesService.getScriptProperties().getProperty(key);
  return v === null || v === undefined || v === '' ? def : v;
}

function fail_(code, message, detail) {
  var e = new Error(message);
  e.apiCode = code;
  e.detail = detail;
  throw e;
}

function now_() {
  return CLOCK_ ? CLOCK_() : new Date();
}

function stamp_() {
  return Utilities.formatDate(now_(), TZ, "yyyy-MM-dd'T'HH:mm:ss");
}

function today_() {
  return Utilities.formatDate(now_(), TZ, 'yyyy-MM-dd');
}

function tahun_() {
  return Number(today_().slice(0, 4));
}

function addDays_(iso, n) {
  var p = iso.split('-');
  var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n));
  return d.toISOString().slice(0, 10);
}

function isoOk_(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  var p = s.split('-');
  var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
  return d.toISOString().slice(0, 10) === s;
}

function uuid_() {
  return Utilities.getUuid();
}

function hex_(bytes) {
  var out = '';
  for (var i = 0; i < bytes.length; i++) {
    var b = bytes[i] < 0 ? bytes[i] + 256 : bytes[i];
    out += (b < 16 ? '0' : '') + b.toString(16);
  }
  return out;
}

function sha256_(text) {
  return hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, text, Utilities.Charset.UTF_8));
}

function hmac_(key, text) {
  return hex_(Utilities.computeHmacSha256Signature(text, key));
}

function randomToken_() {
  return (uuid_() + uuid_()).replace(/-/g, '');
}

function sama_(a, b) {
  // Perbandingan tanpa berhenti di karakter pertama yang beda.
  a = String(a);
  b = String(b);
  if (a.length !== b.length) return false;
  var r = 0;
  for (var i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

function jsonCell_(v, def) {
  if (v === '' || v === null || v === undefined) return def;
  if (typeof v !== 'string') return v;
  try {
    return JSON.parse(v);
  } catch (e) {
    return def;
  }
}

function jsonStr_(v) {
  return JSON.stringify(v);
}

function rupiah_(v) {
  var n = Math.round(Number(v));
  return isFinite(n) && n >= 0 ? n : 0;
}

function bersih_(v, max) {
  if (v === null || v === undefined) return '';
  var s = String(v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim();
  return s.length > (max || 300) ? s.slice(0, max || 300) : s;
}

function log_(ctx, aksi, entitas, idBaris, nomor, detail) {
  db_().insert('activity_logs', {
    id: uuid_(),
    waktu: stamp_(),
    user: ctx && ctx.user ? ctx.user.username : '',
    aksi: aksi,
    entitas: entitas || '',
    id_baris: idBaris || '',
    nomor: nomor || '',
    request_id: ctx && ctx.requestId ? ctx.requestId : '',
    detail: detail === undefined ? '' : typeof detail === 'string' ? detail : jsonStr_(detail),
  });
}

function hakUser_(role, menu) {
  var h = HAK[role];
  return h && h[menu] ? h[menu] : '';
}

function butuh_(ctx, menu, tulis) {
  var h = hakUser_(ctx.user.role, menu);
  if (!h || (tulis && h !== 'w')) {
    fail_('DILARANG', 'Akun Anda tidak punya hak ' + (tulis ? 'mengubah' : 'melihat') + ' menu ini.');
  }
}

function bisa_(ctx, menu, tulis) {
  var h = hakUser_(ctx.user.role, menu);
  return !!h && (!tulis || h === 'w');
}
