'use strict';
/**
 * Port AccountStore.kt + DashboardStore.kt (Android) ke file JSON.
 *
 * Data disimpan di userData Windows (%APPDATA%\Muse Multi-Account):
 *   accounts.json       — daftar akun [{slotId, name}], mulai KOSONG (v0.9 Android)
 *   dashboard.json      — statistik per slot {unread|repliesToday|date|lastOpenedAt|muted|loggedIn|colorIndex}
 *   update-check.json   — cache cek update terakhir
 *   pill-positions.json — posisi pill switch akun per slot (fraksi layar)
 *
 * Sesi login TIDAK disimpan di sini: sesi hidup di partition Electron
 * tiap akun (persist:acc-01 s.d. persist:acc-10) di dalam userData yang
 * sama. Update aplikasi (installer menimpa file program) tidak menyentuh
 * userData, jadi sesi login tetap aman — sama seperti keystore tetap di
 * Android yang menjaga sesi saat update.
 */
const fs = require('fs');
const path = require('path');

/** 10 slot akun — padanan AccountRegistry.kt (Android). */
const SLOTS = Array.from({ length: 10 }, (_, i) => ({
  id: `acc-${String(i + 1).padStart(2, '0')}`,
  defaultName: `Akun ${i + 1}`,
}));

/** 5 warna avatar — sama dengan colors.xml Android. */
const AVATAR_COLORS = ['#6C8CFF', '#2BB3A3', '#E8A33D', '#E05D7A', '#9B7BFF'];
const COLOR_NAMES = ['Biru', 'Teal', 'Oranye', 'Merah muda', 'Ungu'];

function todayString() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function defaultStats() {
  return {
    unread: 0,
    repliesToday: 0,
    date: '',
    lastOpenedAt: 0,
    muted: false,
    // Default true seperti Android: akun yang sudah dipakai umumnya
    // masih login; dikoreksi saat sesi dibuka lagi.
    loggedIn: true,
    colorIndex: -1,
    // Data sisa token (v1.1.0), dibaca best-effort dari layar Usage
    // muse.ai di dalam sesi akun. null = belum pernah terbaca
    // (dashboard menampilkan "belum terbaca", BUKAN angka tebakan).
    // { remainingPct, usedPct, plan, resetText, additionalText,
    //   unlimited, checkedAt }
    token: null,
  };
}

class Store {
  constructor(dir) {
    this.dir = dir;
    this.accountsFile = path.join(dir, 'accounts.json');
    this.statsFile = path.join(dir, 'dashboard.json');
    this.updateFile = path.join(dir, 'update-check.json');
    this.pillFile = path.join(dir, 'pill-positions.json');
    fs.mkdirSync(dir, { recursive: true });
  }

  _readJson(file, fallback) {
    try {
      return JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (_) {
      return fallback;
    }
  }

  _writeJson(file, data) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
  }

  // ---- Akun (AccountStore.kt) ----

  loadAccounts() {
    const list = this._readJson(this.accountsFile, []);
    if (!Array.isArray(list)) return [];
    return list.filter((a) => a && SLOTS.some((s) => s.id === a.slotId));
  }

  saveAccounts(list) {
    this._writeJson(this.accountsFile, list);
  }

  /** Tambah akun di slot kosong pertama. Return slotId atau null kalau penuh. */
  addAccount(name) {
    const current = this.loadAccounts();
    const used = new Set(current.map((a) => a.slotId));
    const free = SLOTS.find((s) => !used.has(s.id));
    if (!free) return null;
    const clean = String(name || '').trim().replace(/[;:\n]/g, '').slice(0, 30) || free.defaultName;
    current.push({ slotId: free.id, name: clean });
    this.saveAccounts(current);
    return free.id;
  }

  renameAccount(slotId, newName) {
    const clean = String(newName || '').trim().replace(/[;:\n]/g, '').slice(0, 30);
    if (!clean) return false;
    const current = this.loadAccounts().map((a) =>
      a.slotId === slotId ? { slotId: a.slotId, name: clean } : a,
    );
    this.saveAccounts(current);
    return true;
  }

  removeAccount(slotId) {
    this.saveAccounts(this.loadAccounts().filter((a) => a.slotId !== slotId));
  }

  // ---- Statistik dashboard (DashboardStore.kt) ----

  getStats(slotId) {
    const all = this._readJson(this.statsFile, {});
    const s = Object.assign(defaultStats(), all[slotId] || {});
    const today = todayString();
    // Rollover tanggal: balasan kemarin tidak lagi dihitung hari ini.
    if (s.date !== today) {
      s.repliesToday = 0;
      s.date = today;
      this.saveStats(slotId, s);
    }
    return s;
  }

  saveStats(slotId, s) {
    const all = this._readJson(this.statsFile, {});
    all[slotId] = s;
    this._writeJson(this.statsFile, all);
  }

  /** Satu balasan Muse selesai. repliesToday selalu naik; unread cuma naik kalau user tidak sedang melihat sesi itu. */
  recordReply(slotId, markUnread) {
    const s = this.getStats(slotId);
    s.unread = markUnread ? s.unread + 1 : s.unread;
    s.repliesToday += 1;
    s.date = todayString();
    this.saveStats(slotId, s);
  }

  /** Akun dibuka: tandai sudah dibaca + catat waktu dibuka. */
  markOpened(slotId) {
    const s = this.getStats(slotId);
    s.unread = 0;
    s.lastOpenedAt = Date.now();
    this.saveStats(slotId, s);
  }

  setLoggedIn(slotId, loggedIn) {
    const s = this.getStats(slotId);
    if (s.loggedIn !== loggedIn) {
      s.loggedIn = loggedIn;
      this.saveStats(slotId, s);
    }
  }

  setMuted(slotId, muted) {
    const s = this.getStats(slotId);
    if (s.muted !== muted) {
      s.muted = muted;
      this.saveStats(slotId, s);
    }
  }

  setColorIndex(slotId, index) {
    const s = this.getStats(slotId);
    if (s.colorIndex !== index) {
      s.colorIndex = index;
      this.saveStats(slotId, s);
    }
  }

  // ---- Sisa token (v1.1.0) ----

  /** Data token terakhir yang berhasil dibaca, atau null. */
  getToken(slotId) {
    const s = this.getStats(slotId);
    return s.token && typeof s.token === 'object' ? s.token : null;
  }

  /** Simpan data token (sudah divalidasi di main process). */
  setToken(slotId, data) {
    const s = this.getStats(slotId);
    const num = (v) => (typeof v === 'number' && v >= 0 && v <= 100 ? v : null);
    const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');
    s.token = {
      remainingPct: num(data.remainingPct),
      usedPct: num(data.usedPct),
      plan: str(data.plan, 30),
      resetText: str(data.resetText, 120),
      additionalText: str(data.additionalText, 120),
      unlimited: !!data.unlimited,
      checkedAt: Date.now(),
    };
    this.saveStats(slotId, s);
    return s.token;
  }

  clearSlot(slotId) {
    const all = this._readJson(this.statsFile, {});
    delete all[slotId];
    this._writeJson(this.statsFile, all);
  }

  /** Total belum dibaca dari akun yang TIDAK dibisukan (dipakai badge). */
  totalUnreadUnmuted() {
    return this.loadAccounts().reduce((sum, a) => {
      const s = this.getStats(a.slotId);
      return sum + (s.muted ? 0 : s.unread);
    }, 0);
  }

  // ---- Posisi pill switch akun ----

  getPillPosition(slotId) {
    const all = this._readJson(this.pillFile, {});
    const p = all[slotId];
    if (!p || typeof p.fx !== 'number' || typeof p.fy !== 'number') return null;
    return { fx: Math.min(1, Math.max(0, p.fx)), fy: Math.min(1, Math.max(0, p.fy)) };
  }

  setPillPosition(slotId, fx, fy) {
    const all = this._readJson(this.pillFile, {});
    all[slotId] = { fx, fy };
    this._writeJson(this.pillFile, all);
  }

  // ---- Cache cek update ----

  getUpdateCache() {
    return this._readJson(this.updateFile, null);
  }

  setUpdateCache(info) {
    this._writeJson(this.updateFile, info);
  }
}

module.exports = { Store, SLOTS, AVATAR_COLORS, COLOR_NAMES, todayString };
