// Pintu masuk web app. Semua permintaan: POST teks JSON {action, token, payload, request_id}.
// Selalu membalas HTTP 200 dengan {ok:true, data} atau {ok:false, error:{code, message, detail}}.

function doGet() {
  return jsonOut_({ ok: true, data: { app: 'planet-production', versi_skema: APP_VERSI_SKEMA } });
}

function doPost(e) {
  var req;
  try {
    req = JSON.parse(e && e.postData ? e.postData.contents : '{}');
  } catch (err) {
    return jsonOut_({ ok: false, error: { code: 'INVALID', message: 'Permintaan bukan JSON.' } });
  }
  return jsonOut_(handle(req));
}

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Daftar aksi: [fungsi, perlu sesi?, menulis?]
function aksi_() {
  var e = function (k, f) { return function (ctx, p) { return f(ctx, k, p); }; };
  var a = {
    ping: [function () { return { pong: true }; }, false, false],
    login: [function (ctx, p) { return cmdLogin_(p); }, false, false],
    logout: [cmdLogout_, true, false],
    me: [cmdMe_, true, false],
    'auth.gantiPassword': [cmdGantiPassword_, true, true],
    'meta.bootstrap': [cmdBootstrap_, true, false],
    'meta.ringkasan': [function (ctx) { butuh_(ctx, 'ringkasan', false); return cmdRingkasan_(ctx); }, true, false],
    'teknis.save': [cmdTeknis_, true, true],
    'artis.list': [cmdArtis_, true, false],
    'alat.list': [cmdAlatDaftar_, true, false],
    'alat.save': [cmdAlatSimpan_, true, true],
    'alat.delete': [cmdAlatHapus_, true, true],
    'foto.upload': [cmdFotoUnggah_, true, true],
    'foto.token': [cmdFotoToken_, true, false],
    foto: [cmdFoto_, true, false],
    'foto.delete': [cmdFotoHapus_, true, true],
    'log.list': [cmdLog_, true, false],
    'user.list': [function (ctx) { butuh_(ctx, 'pengaturan', true); return cmdUserList_(); }, true, false],
    'user.save': [function (ctx, p) { butuh_(ctx, 'pengaturan', true); return cmdUserSimpan_(ctx, p); }, true, true],
    'user.resetPassword': [function (ctx, p) { butuh_(ctx, 'pengaturan', true); return cmdUserResetPassword_(ctx, p); }, true, true],
  };
  Object.keys(ENT).forEach(function (k) {
    a[k + '.list'] = [e(k, cmdDaftar_), true, false];
    a[k + '.get'] = [e(k, cmdAmbil_), true, false];
    a[k + '.save'] = [e(k, cmdSimpan_), true, true];
    a[k + '.status'] = [e(k, cmdStatus_), true, true];
    a[k + '.impact'] = [e(k, cmdDampak_), true, false];
    a[k + '.delete'] = [e(k, cmdHapus_), true, true];
  });
  return a;
}

var BEBAS_GANTI_PASSWORD = ['logout', 'me', 'auth.gantiPassword'];

function handle(req) {
  try {
    req = req || {};
    var def = aksi_()[req.action];
    if (!def) fail_('INVALID', 'Aksi tidak dikenal: ' + req.action);
    var p = req.payload && typeof req.payload === 'object' ? req.payload : {};
    var ctx = null;
    if (def[1]) {
      ctx = sesi_(req.token);
      if (String(ctx.user.must_change_password) === '1' && BEBAS_GANTI_PASSWORD.indexOf(req.action) < 0) {
        fail_('GANTI_PASSWORD', 'Ganti password sementara Anda dulu.');
      }
      ctx.requestId = bersih_(req.request_id, 64);
    }
    if (!def[2]) return { ok: true, data: def[0](ctx, p) };

    // Tulis: satu per satu di dalam kunci, dengan request_id anti dobel.
    return denganKunci_(function () {
      var cache = CacheService.getScriptCache();
      var key = ctx.requestId ? 'req:' + ctx.user.id + ':' + ctx.requestId : '';
      if (key) {
        var lama = cache.get(key);
        if (lama) return JSON.parse(lama);
      }
      var hasil = { ok: true, data: def[0](ctx, p) };
      if (key) {
        var s = JSON.stringify(hasil);
        if (s.length < 90000) cache.put(key, s, 21600);
      }
      return hasil;
    });
  } catch (err) {
    if (err && err.apiCode) {
      return { ok: false, error: { code: err.apiCode, message: err.message, detail: err.detail || null } };
    }
    try {
      console.error(err && err.stack ? err.stack : String(err));
    } catch (e2) {
      // abaikan
    }
    return { ok: false, error: { code: 'SERVER', message: 'Terjadi kesalahan di server: ' + (err && err.message ? err.message : String(err)) } };
  }
}
