// Backup harian, ekspor JSON bulanan, arsip tahunan, dan pemasangan trigger.

function folderBackup_() {
  var id = propOpt_('BACKUP_FOLDER_ID', '');
  if (id) return DriveApp.getFolderById(id);
  var it = DriveApp.getFoldersByName('Planet Backup');
  return it.hasNext() ? it.next() : DriveApp.createFolder('Planet Backup');
}

function backupHarian() {
  var folder = folderBackup_();
  var nama = 'Planet-harian-' + today_();
  DriveApp.getFileById(prop_('SPREADSHEET_ID')).makeCopy(nama, folder);
  // Simpan 30 salinan terakhir.
  var files = [];
  var it = folder.getFiles();
  while (it.hasNext()) {
    var f = it.next();
    if (f.getName().indexOf('Planet-harian-') === 0) files.push(f);
  }
  files.sort(function (a, b) { return b.getName().localeCompare(a.getName()); });
  files.slice(30).forEach(function (f) { f.setTrashed(true); });
}

function dataEkspor_() {
  var out = { dibuat: stamp_(), versi_skema: APP_VERSI_SKEMA, sheets: {} };
  Object.keys(SCHEMA).forEach(function (name) {
    if (name === 'sessions') return;
    out.sheets[name] = db_().all(name).map(function (r) {
      if (name === 'users') { r = Object.assign({}, r); delete r.salt; delete r.password_hash; }
      return r;
    });
  });
  return out;
}

// Ekspor JSON ke Drive (folder Planet Backup). Unduh dan simpan ke repo bila perlu.
function eksporJson(namaFile) {
  var nama = namaFile || 'planet-export-' + today_().slice(0, 7) + '.json';
  folderBackup_().createFile(nama, JSON.stringify(dataEkspor_(), null, 1), 'application/json');
  return nama;
}

function eksporBulanan() {
  eksporJson();
  // Di bulan Januari sekalian arsip tahunan.
  if (today_().slice(5, 7) === '01') arsipTahunan();
}

function arsipTahunan() {
  var lalu = tahun_() - 1;
  var folder = folderBackup_();
  var nama = 'Planet-' + lalu;
  if (!folder.getFilesByName(nama).hasNext()) DriveApp.getFileById(prop_('SPREADSHEET_ID')).makeCopy(nama, folder);
  if (!folder.getFilesByName(lalu + '.json').hasNext()) eksporJson(lalu + '.json');
}

// Jalankan sekali dari editor. Memasang semua trigger waktu (aman diulang).
function pasangTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('backupHarian').timeBased().everyDays(1).atHour(2).create();
  ScriptApp.newTrigger('cekHarian').timeBased().everyDays(1).atHour(3).create();
  ScriptApp.newTrigger('cekMingguan').timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(4).create();
  ScriptApp.newTrigger('eksporBulanan').timeBased().onMonthDay(1).atHour(5).create();
  console.log('Trigger terpasang: backupHarian, cekHarian, cekMingguan, eksporBulanan.');
}
