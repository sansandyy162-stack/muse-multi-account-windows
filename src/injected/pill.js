/**
 * Tombol pill nama akun di dalam sesi muse.ai — padanan switchButton di
 * MuseActivity.kt (Android).
 *
 * Dijalankan di dunia halaman (main world) lewat <script> yang disuntik
 * preload, jadi bisa memakai window.museMulti (contextBridge) dan
 * window.MuseNotifyBridge / window.MuseDownloadBridge.
 *
 * - Pill gelap di pojok kanan atas, menampilkan nama akun + "▾".
 * - Bisa DI-DRAG ke mana saja; posisi tersimpan sebagai fraksi layar
 *   (tetap proporsional walau jendela diubah ukurannya).
 * - Klik (tanpa drag) = menu pindah akun / menu utama / tambah akun.
 * - Kalau muse.ai (SPA) menghapus pill dari DOM, dipasang lagi otomatis.
 */
(function () {
  if (window.__museMultiPill) return;
  window.__museMultiPill = true;
  var bridge = window.museMulti;
  if (!bridge) return;

  var PILL_ID = 'muse-multi-pill';
  var MENU_ID = 'muse-multi-pill-menu';
  var currentName = bridge.accountName || 'Akun';

  function pillStyle(el) {
    el.id = PILL_ID;
    el.textContent = currentName + ' ▾';
    el.style.cssText =
      'position:fixed;top:16px;right:16px;z-index:2147483647;' +
      'background:rgba(27,30,36,0.95);color:#fff;font-family:system-ui,Segoe UI,Arial,sans-serif;' +
      'font-size:14px;font-weight:700;padding:10px 18px;border:1px solid #2A2E37;border-radius:999px;' +
      'cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,0.45);user-select:none;-webkit-user-select:none;' +
      'white-space:nowrap;';
  }

  function closeMenu() {
    var m = document.getElementById(MENU_ID);
    if (m) m.remove();
  }

  function openMenu(pill) {
    closeMenu();
    var menu = document.createElement('div');
    menu.id = MENU_ID;
    menu.style.cssText =
      'position:fixed;z-index:2147483647;min-width:220px;max-width:300px;' +
      'background:#1B1E24;color:#fff;border:1px solid #2A2E37;border-radius:12px;' +
      'box-shadow:0 8px 28px rgba(0,0,0,0.55);padding:6px;' +
      'font-family:system-ui,Segoe UI,Arial,sans-serif;font-size:14px;';
    var r = pill.getBoundingClientRect();
    menu.style.top = Math.min(window.innerHeight - 40, r.bottom + 8) + 'px';
    menu.style.right = Math.max(8, window.innerWidth - r.right) + 'px';

    function item(label, onClick, bold) {
      var b = document.createElement('button');
      b.textContent = label;
      b.style.cssText =
        'display:block;width:100%;text-align:left;background:transparent;color:#fff;border:0;' +
        'padding:10px 12px;border-radius:8px;cursor:pointer;font-size:14px;' +
        (bold ? 'font-weight:700;' : '') +
        'font-family:inherit;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
      b.addEventListener('mouseenter', function () { b.style.background = '#2A2E37'; });
      b.addEventListener('mouseleave', function () { b.style.background = 'transparent'; });
      b.addEventListener('click', function () { closeMenu(); onClick(); });
      menu.appendChild(b);
      return b;
    }

    bridge.getAccounts().then(function (res) {
      var accounts = (res && res.accounts) || [];
      var current = res && res.currentSlotId;
      if (!accounts.length) {
        item('Belum ada akun', function () {});
      }
      accounts.forEach(function (a) {
        item((a.slotId === current ? '✓ ' : '') + a.name, function () {
          if (a.slotId !== current) bridge.switchAccount(a.slotId);
        }, a.slotId === current);
      });
      var sep = document.createElement('div');
      sep.style.cssText = 'height:1px;background:#2A2E37;margin:6px 4px;';
      menu.appendChild(sep);
      item('Menu utama', function () { bridge.openDashboard(); });
      item('＋ Tambah akun', function () { bridge.requestAddAccount(); });
    }).catch(function () {
      item('Menu utama', function () { bridge.openDashboard(); });
    });

    document.body.appendChild(menu);
    setTimeout(function () {
      document.addEventListener('pointerdown', function onDocDown(e) {
        if (!menu.contains(e.target) && e.target !== pill) {
          closeMenu();
          document.removeEventListener('pointerdown', onDocDown);
        }
      });
    }, 0);
  }

  function refreshName() {
    bridge.getAccounts().then(function (res) {
      var me = ((res && res.accounts) || []).find(function (a) { return a.slotId === bridge.slotId; });
      if (me && me.name && me.name !== currentName) {
        currentName = me.name;
        var pill = document.getElementById(PILL_ID);
        if (pill) pill.textContent = currentName + ' ▾';
      }
    }).catch(function () {});
  }

  function createPill() {
    if (document.getElementById(PILL_ID) || !document.body) return null;
    var pill = document.createElement('button');
    pillStyle(pill);
    document.body.appendChild(pill);

    // Tempelkan posisi tersimpan (fraksi layar); kalau belum ada, tetap pojok kanan atas.
    bridge.getPillPosition().then(function (pos) {
      if (!pos) return;
      var maxX = Math.max(0, window.innerWidth - pill.offsetWidth);
      var maxY = Math.max(0, window.innerHeight - pill.offsetHeight);
      pill.style.left = Math.min(maxX, Math.max(0, pos.fx * window.innerWidth)) + 'px';
      pill.style.top = Math.min(maxY, Math.max(0, pos.fy * window.innerHeight)) + 'px';
      pill.style.right = 'auto';
    }).catch(function () {});

    var drag = null;
    pill.addEventListener('pointerdown', function (e) {
      drag = { x: e.clientX, y: e.clientY, left: pill.offsetLeft, top: pill.offsetTop, moved: false };
      pill.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    pill.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x;
      var dy = e.clientY - drag.y;
      if (!drag.moved && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) drag.moved = true;
      if (drag.moved) {
        var maxX = Math.max(0, window.innerWidth - pill.offsetWidth);
        var maxY = Math.max(0, window.innerHeight - pill.offsetHeight);
        pill.style.left = Math.min(maxX, Math.max(0, drag.left + dx)) + 'px';
        pill.style.top = Math.min(maxY, Math.max(0, drag.top + dy)) + 'px';
        pill.style.right = 'auto';
      }
    });
    pill.addEventListener('pointerup', function () {
      if (!drag) return;
      if (!drag.moved) {
        openMenu(pill);
      } else {
        // Simpan posisi sebagai fraksi (proporsional walau jendela diubah ukuran).
        var fx = window.innerWidth > 0 ? pill.offsetLeft / window.innerWidth : 0;
        var fy = window.innerHeight > 0 ? pill.offsetTop / window.innerHeight : 0;
        try { bridge.setPillPosition(fx, fy); } catch (_) {}
      }
      drag = null;
    });
    pill.addEventListener('pointercancel', function () { drag = null; });

    window.addEventListener('resize', function () {
      var maxX = Math.max(0, window.innerWidth - pill.offsetWidth);
      var maxY = Math.max(0, window.innerHeight - pill.offsetHeight);
      pill.style.left = Math.min(maxX, Math.max(0, pill.offsetLeft)) + 'px';
      pill.style.top = Math.min(maxY, Math.max(0, pill.offsetTop)) + 'px';
    });
    return pill;
  }

  function ensurePill() {
    if (!document.body) return;
    createPill();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensurePill);
  } else {
    ensurePill();
  }
  // SPA muse.ai bisa merombak DOM: pasang lagi pill kalau hilang.
  var observer = new MutationObserver(function () {
    if (!document.getElementById(PILL_ID)) ensurePill();
  });
  function watch() {
    if (document.body) observer.observe(document.body, { childList: true, subtree: false });
  }
  if (document.body) watch();
  else document.addEventListener('DOMContentLoaded', watch);
  window.addEventListener('focus', refreshName);
})();
