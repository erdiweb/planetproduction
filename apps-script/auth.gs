// Login, sesi, hak akses, dan manajemen akun.

function hashPassword_(salt, password) {
  return hmac_(prop_('PEPPER'), salt + ':' + password);
}

function cekPassword_(pw) {
  if (typeof pw !== 'string' || pw.length < 8 || pw.length > 100) {
    fail_('PASSWORD', 'Password minimal 8 karakter.');
  }
}

function userPublik_(u) {
  return {
    id: u.id, username: u.username, nama: u.nama, role: u.role, status: u.status,
    must_change_password: String(u.must_change_password) === '1',
  };
}

function hakMap_(role) {
  return HAK[role] || {};
}

function cmdLogin_(p) {
  var username = bersih_(p.username, 60).toLowerCase();
  var cache = CacheService.getScriptCache();
  var key = 'rl:' + username;
  var gagal = Number(cache.get(key) || 0);
  if (gagal >= LOGIN_GAGAL_MAKS) fail_('TERKUNCI', 'Terlalu banyak percobaan gagal. Coba lagi dalam 15 menit.');

  var u = db_().all('users').filter(function (x) { return String(x.username).toLowerCase() === username; })[0];
  var ok = false;
  if (u && u.status === 'Aktif' && typeof p.password === 'string') {
    ok = sama_(hashPassword_(u.salt, p.password), u.password_hash);
  }
  if (!ok) {
    cache.put(key, String(gagal + 1), LOGIN_GAGAL_DETIK);
    fail_('LOGIN', 'Username atau password salah.');
  }
  cache.remove(key);

  var d = db_();
  var sekarang = stamp_();
  d.all('sessions').forEach(function (s) {
    if (String(s.kedaluwarsa) < sekarang) d.remove('sessions', 'token_hash', s.token_hash);
  });
  var token = randomToken_();
  d.insert('sessions', {
    token_hash: sha256_(token),
    user_id: u.id,
    dibuat: sekarang,
    kedaluwarsa: Utilities.formatDate(new Date(now_().getTime() + SESI_JAM * 3600 * 1000), TZ, "yyyy-MM-dd'T'HH:mm:ss"),
  });
  log_({ user: u }, 'login', 'users', u.id, '', '');
  return { token: token, user: userPublik_(u), hak: hakMap_(u.role) };
}

function sesi_(token) {
  if (typeof token !== 'string' || token.length < 20) fail_('SESI', 'Sesi tidak valid. Silakan masuk lagi.');
  var h = sha256_(token);
  var s = db_().all('sessions').filter(function (x) { return sama_(x.token_hash, h); })[0];
  if (!s) fail_('SESI', 'Sesi tidak valid. Silakan masuk lagi.');
  if (String(s.kedaluwarsa) < stamp_()) {
    db_().remove('sessions', 'token_hash', s.token_hash);
    fail_('SESI', 'Sesi sudah berakhir. Silakan masuk lagi.');
  }
  var u = db_().all('users').filter(function (x) { return x.id === s.user_id; })[0];
  if (!u || u.status !== 'Aktif') fail_('SESI', 'Akun tidak aktif.');
  return { user: u, tokenHash: s.token_hash };
}

function hapusSesiUser_(userId) {
  var d = db_();
  d.all('sessions').forEach(function (s) {
    if (s.user_id === userId) d.remove('sessions', 'token_hash', s.token_hash);
  });
}

function cmdLogout_(ctx) {
  db_().remove('sessions', 'token_hash', ctx.tokenHash);
  return { keluar: true };
}

function cmdMe_(ctx) {
  return { user: userPublik_(ctx.user), hak: hakMap_(ctx.user.role) };
}

function cmdGantiPassword_(ctx, p) {
  var u = ctx.user;
  if (!sama_(hashPassword_(u.salt, String(p.lama || '')), u.password_hash)) {
    fail_('PASSWORD', 'Password lama salah.');
  }
  cekPassword_(p.baru);
  if (p.baru === p.lama) fail_('PASSWORD', 'Password baru harus berbeda dari yang lama.');
  var salt = randomToken_().slice(0, 32);
  db_().update('users', 'id', u.id, {
    salt: salt, password_hash: hashPassword_(salt, p.baru), must_change_password: '0', diubah: stamp_(),
  });
  // Sesi lain milik akun ini dimatikan, sesi sekarang dipertahankan.
  var d = db_();
  d.all('sessions').forEach(function (s) {
    if (s.user_id === u.id && s.token_hash !== ctx.tokenHash) d.remove('sessions', 'token_hash', s.token_hash);
  });
  log_(ctx, 'ganti_password', 'users', u.id, '', '');
  return { ok: true };
}

// ---- Manajemen akun (admin) ----

function cmdUserList_() {
  return db_().all('users').map(userPublik_);
}

function jumlahAdminAktif_(kecuali) {
  return db_().all('users').filter(function (u) {
    return u.role === 'admin' && u.status === 'Aktif' && u.id !== kecuali;
  }).length;
}

function cmdUserSimpan_(ctx, p) {
  var d = db_();
  var username = bersih_(p.username, 60).toLowerCase();
  if (!/^[a-z0-9._-]{3,40}$/.test(username)) fail_('INVALID', 'Username 3-40 karakter: huruf kecil, angka, titik, minus, garis bawah.');
  if (ROLES.indexOf(p.role) < 0) fail_('INVALID', 'Role tidak dikenal.');
  var status = p.status === 'Nonaktif' ? 'Nonaktif' : 'Aktif';
  var nama = bersih_(p.nama, 80) || username;
  var all = d.all('users');
  var dup = all.filter(function (u) { return String(u.username).toLowerCase() === username && u.id !== p.id; })[0];
  if (dup) fail_('INVALID', 'Username sudah dipakai.');

  if (p.id) {
    var u = all.filter(function (x) { return x.id === p.id; })[0];
    if (!u) fail_('TIDAK_ADA', 'Akun tidak ditemukan.');
    if (u.role === 'admin' && (p.role !== 'admin' || status !== 'Aktif') && jumlahAdminAktif_(u.id) === 0) {
      fail_('INVALID', 'Harus ada minimal satu admin aktif.');
    }
    d.update('users', 'id', u.id, { username: username, nama: nama, role: p.role, status: status, diubah: stamp_() });
    if (status !== 'Aktif' || p.role !== u.role) hapusSesiUser_(u.id);
    log_(ctx, 'user_ubah', 'users', u.id, username, { role: p.role, status: status });
    return { id: u.id };
  }
  cekPassword_(p.password);
  var id = uuid_();
  var salt = randomToken_().slice(0, 32);
  d.insert('users', {
    id: id, username: username, nama: nama, role: p.role, status: status, salt: salt,
    password_hash: hashPassword_(salt, p.password), must_change_password: '1', dibuat: stamp_(), diubah: stamp_(),
  });
  log_(ctx, 'user_baru', 'users', id, username, { role: p.role });
  return { id: id };
}

function cmdUserResetPassword_(ctx, p) {
  cekPassword_(p.password);
  var u = db_().all('users').filter(function (x) { return x.id === p.id; })[0];
  if (!u) fail_('TIDAK_ADA', 'Akun tidak ditemukan.');
  var salt = randomToken_().slice(0, 32);
  db_().update('users', 'id', u.id, {
    salt: salt, password_hash: hashPassword_(salt, p.password), must_change_password: '1', diubah: stamp_(),
  });
  hapusSesiUser_(u.id);
  log_(ctx, 'user_reset_password', 'users', u.id, u.username, '');
  return { ok: true };
}
