// Jalankan dari editor Apps Script (pilih fungsi lalu Run).

// Membuat semua sheet dan kolom. Aman dijalankan berulang: tidak menghapus data,
// hanya menambah sheet atau kolom yang belum ada.
function siapkanSkema() {
  var d = db_();
  var laporan = [];
  Object.keys(SCHEMA).forEach(function (name) {
    var tambah = d.ensure(name, SCHEMA[name]);
    if (tambah.length) laporan.push(name + ': +' + tambah.join(', '));
  });
  var cfg = d.all('app_config').filter(function (r) { return r.kunci === 'versi_skema'; })[0];
  if (cfg) d.update('app_config', 'kunci', 'versi_skema', { nilai: String(APP_VERSI_SKEMA) });
  else d.insert('app_config', { kunci: 'versi_skema', nilai: String(APP_VERSI_SKEMA) });
  console.log(laporan.length ? laporan.join('\n') : 'Skema sudah lengkap, tidak ada perubahan.');
  return laporan;
}

// Membuat akun admin pertama. Isi dulu Script Property ADMIN_PASSWORD_AWAL
// (minimal 8 karakter). Property itu dihapus otomatis setelah dipakai.
function buatAdminPertama() {
  var d = db_();
  if (d.all('users').length) throw new Error('Sudah ada akun. Tambah akun lain lewat menu Pengaturan di aplikasi.');
  var props = PropertiesService.getScriptProperties();
  var pw = props.getProperty('ADMIN_PASSWORD_AWAL');
  cekPassword_(pw);
  var salt = randomToken_().slice(0, 32);
  d.insert('users', {
    id: uuid_(), username: 'admin', nama: 'Admin', role: 'admin', status: 'Aktif', salt: salt,
    password_hash: hashPassword_(salt, pw), must_change_password: '1', dibuat: stamp_(), diubah: stamp_(),
  });
  props.deleteProperty('ADMIN_PASSWORD_AWAL');
  console.log('Akun "admin" dibuat. Masuk ke aplikasi dan ganti password-nya.');
}
