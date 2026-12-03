'use strict';
/**
 * Dashboard (menu utama) — port MainActivity.kt (Android v0.22).
 *
 * - Ringkasan: jumlah akun • online • balasan hari ini • belum dibaca.
 * - Kartu per akun TANPA cuplikan balasan terakhir (dihapus di Android
 *   v0.20 atas permintaan user). Urutan: AKTIF dulu, lalu yang ada
 *   belum dibaca, lalu sisanya berdasarkan terakhir dibuka.
 * - Klik-kanan kartu = ubah nama / ubah warna (5 warna) / hapus akun
 *   (padanan long-press di Android). Tombol × di kartu = hapus akun.
 * - Banner update + tombol "Periksa update" (cek manual, offline = diam).
 */
const COLOR_NAMES = ['Biru', 'Teal', 'Oranye', 'Merah muda', 'Ungu'];
const COLOR_HEX = ['#6C8CFF', '#2BB3A3', '#E8A33D', '#E05D7A', '#9B7BFF'];

const $ = (id) => document.getElementById(id);
let state = null;
let toastTimer = null;

function showToast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add('hidden'), 3500);
}

/** "Terakhir dibuka": jam kalau hari ini, "Kemarin jam" kalau kemarin, tanggal kalau lebih lama. */
function formatLastOpened(millis) {
  if (!millis) return 'belum pernah';
  const d = new Date(millis);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - 24 * 60 * 60 * 1000;
  const hhmm = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  if (millis >= startOfToday) return hhmm;
  if (millis >= startOfYesterday) return `Kemarin ${hhmm}`;
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
}

function render() {
  if (!state) return;
  const s = state.summary;
  $('summary').textContent =
    `${s.total} akun • ${s.online} online • ${s.repliesToday} balasan hari ini • ${s.unread} belum dibaca`;
  $('footer-text').textContent =
    `Maksimal ${state.maxAccounts} akun · tiap akun punya jendela & cookie sendiri · v${state.version}`;

  // Banner "Update tersedia" — cuma tag versi + tombol Download.
  // Download membuka URL release di browser (tidak pernah instal diam-diam).
  const banner = $('update-banner');
  if (state.update && state.update.isNewer) {
    $('update-text').textContent = `Update tersedia ${state.update.tag}`;
    $('update-download').onclick = () => window.museDashboard.openExternal(state.update.downloadUrl);
    banner.classList.remove('hidden');
  } else {
    banner.classList.add('hidden');
  }

  const list = $('account-list');
  list.innerHTML = '';
  if (!state.accounts.length) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = 'Belum ada akun. Tambah akun Muse dulu di bawah.';
    list.appendChild(empty);
    return;
  }

  // Urutan kartu (Android): akun yang terakhir dibuka (AKTIF) dulu, lalu
  // yang ada belum dibaca (paling banyak dulu), lalu berdasarkan terakhir dibuka.
  const activeSlotId = state.accounts
    .filter((a) => a.stats.lastOpenedAt > 0)
    .sort((a, b) => b.stats.lastOpenedAt - a.stats.lastOpenedAt)[0]?.slotId;
  const sorted = [...state.accounts].sort((a, b) => {
    if ((a.slotId === activeSlotId) !== (b.slotId === activeSlotId)) {
      return a.slotId === activeSlotId ? -1 : 1;
    }
    const au = a.stats.unread > 0;
    const bu = b.stats.unread > 0;
    if (au !== bu) return au ? -1 : 1;
    if (a.stats.unread !== b.stats.unread) return b.stats.unread - a.stats.unread;
    return b.stats.lastOpenedAt - a.stats.lastOpenedAt;
  });

  for (const acc of sorted) {
    const stats = acc.stats;
    const card = document.createElement('div');
    card.className = 'card';

    const top = document.createElement('div');
    top.className = 'card-top';
    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.style.background = acc.color;
    avatar.textContent = (acc.name[0] || '?').toUpperCase();
    const nameEl = document.createElement('div');
    nameEl.className = 'card-name';
    nameEl.textContent = acc.name;
    const statusPill = document.createElement('span');
    statusPill.className = 'pill ' + (stats.loggedIn ? 'pill-online' : 'pill-offline');
    statusPill.textContent = stats.loggedIn ? 'Online' : 'Perlu login';
    top.appendChild(avatar);
    top.appendChild(nameEl);
    top.appendChild(statusPill);
    if (acc.slotId === activeSlotId) {
      const aktif = document.createElement('span');
      aktif.className = 'pill pill-active';
      aktif.textContent = 'AKTIF';
      top.appendChild(aktif);
    }
    const del = document.createElement('button');
    del.className = 'card-delete';
    del.textContent = '×';
    del.title = 'Hapus akun';
    del.addEventListener('click', (e) => {
      e.stopPropagation();
      askDelete(acc);
    });
    top.appendChild(del);
    card.appendChild(top);

    const statsEl = document.createElement('div');
    statsEl.className = 'card-stats';
    statsEl.textContent =
      `Balasan hari ini: ${stats.repliesToday} • Belum dibaca: ${stats.unread} • Terakhir dibuka: ${formatLastOpened(stats.lastOpenedAt)}`;
    card.appendChild(statsEl);

    const actions = document.createElement('div');
    actions.className = 'card-actions';
    const openBtn = document.createElement('button');
    openBtn.className = 'btn btn-accent';
    openBtn.textContent = 'Buka';
    openBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      window.museDashboard.openAccount(acc.slotId);
    });
    const reloadBtn = document.createElement('button');
    reloadBtn.className = 'btn btn-card';
    reloadBtn.textContent = 'Muat ulang';
    reloadBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      window.museDashboard.reloadAccount(acc.slotId);
    });
    const muteBtn = document.createElement('button');
    muteBtn.className = 'btn btn-card';
    muteBtn.textContent = stats.muted ? '🔕 Dibisukan' : '🔔 Bisukan';
    muteBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      await window.museDashboard.setMuted(acc.slotId, !stats.muted);
      await refresh();
    });
    actions.appendChild(openBtn);
    actions.appendChild(reloadBtn);
    actions.appendChild(muteBtn);
    card.appendChild(actions);

    card.addEventListener('click', () => window.museDashboard.openAccount(acc.slotId));
    card.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      showCardMenu(e.clientX, e.clientY, acc);
    });
    list.appendChild(card);
  }
}

async function refresh() {
  state = await window.museDashboard.getState();
  render();
}

// ---- Modal tambah / ubah nama ----
let modalMode = 'add';
let modalSlotId = null;

function openModal(mode, acc) {
  modalMode = mode;
  modalSlotId = acc ? acc.slotId : null;
  $('modal-title').textContent = mode === 'add' ? 'Tambah akun Muse' : 'Ubah nama akun';
  $('modal-desc').textContent =
    mode === 'add'
      ? 'Nama profil bebas, sesuai keinginan sendiri. Akun baru dapat slot sendiri, loginnya tidak akan menimpa akun lain.'
      : 'Nama ini yang tampil di menu utama. Biasanya nama akun Muse yang login di sesi ini.';
  $('modal-ok').textContent = mode === 'add' ? 'Tambah & buka' : 'Simpan';
  $('modal-input').value = acc ? acc.name : '';
  $('modal-overlay').classList.remove('hidden');
  $('modal-input').focus();
  $('modal-input').select();
}

function closeModal() {
  $('modal-overlay').classList.add('hidden');
}

async function submitModal() {
  const name = $('modal-input').value.trim();
  if (!name) {
    showToast('Isi dulu namanya');
    return;
  }
  if (modalMode === 'add') {
    const res = await window.museDashboard.addAccount(name);
    closeModal();
    if (!res.ok) {
      showToast(res.error || 'Gagal menambah akun');
      return;
    }
    await refresh();
    window.museDashboard.openAccount(res.slotId);
  } else {
    const res = await window.museDashboard.renameAccount(modalSlotId, name);
    closeModal();
    if (!res.ok) showToast('Gagal mengubah nama');
    await refresh();
  }
}

function askDelete(acc) {
  if (!window.confirm(
    `Hapus akun ${acc.name}?\n\nAkun dihapus dari daftar dan sesi loginnya ikut kehapus. Kalau nanti ditambah lagi, harus login ulang.`,
  )) {
    return;
  }
  window.museDashboard.deleteAccount(acc.slotId).then(async () => {
    showToast(`Akun ${acc.name} dihapus`);
    await refresh();
  });
}

// ---- Menu klik-kanan kartu (padanan long-press Android) ----
function hideCardMenu() {
  $('card-menu').classList.add('hidden');
  $('card-menu').innerHTML = '';
}

function showCardMenu(x, y, acc) {
  const menu = $('card-menu');
  menu.innerHTML = '';
  const addItem = (label, onClick, danger) => {
    const b = document.createElement('button');
    b.textContent = label;
    if (danger) b.className = 'danger';
    b.addEventListener('click', () => {
      hideCardMenu();
      onClick();
    });
    menu.appendChild(b);
  };
  addItem('Ubah nama', () => openModal('rename', acc));
  const label = document.createElement('div');
  label.className = 'menu-label';
  label.textContent = 'Warna akun:';
  menu.appendChild(label);
  const row = document.createElement('div');
  row.className = 'color-row';
  const currentColor = acc.stats.colorIndex >= 0
    ? acc.stats.colorIndex
    : (state.accounts.findIndex((a) => a.slotId === acc.slotId) % COLOR_HEX.length);
  COLOR_HEX.forEach((hex, i) => {
    const dot = document.createElement('button');
    dot.className = 'color-dot' + (i === currentColor ? ' selected' : '');
    dot.style.background = hex;
    dot.title = COLOR_NAMES[i];
    dot.addEventListener('click', async () => {
      hideCardMenu();
      await window.museDashboard.setColor(acc.slotId, i);
      await refresh();
    });
    row.appendChild(dot);
  });
  menu.appendChild(row);
  addItem('Hapus akun', () => askDelete(acc), true);
  menu.classList.remove('hidden');
  const mw = menu.offsetWidth;
  const mh = menu.offsetHeight;
  menu.style.left = Math.min(x, window.innerWidth - mw - 8) + 'px';
  menu.style.top = Math.min(y, window.innerHeight - mh - 8) + 'px';
}

document.addEventListener('click', (e) => {
  if (!$('card-menu').contains(e.target)) hideCardMenu();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    hideCardMenu();
    closeModal();
  }
});

$('add-btn').addEventListener('click', () => openModal('add'));
$('modal-cancel').addEventListener('click', closeModal);
$('modal-overlay').addEventListener('click', (e) => {
  if (e.target === $('modal-overlay')) closeModal();
});
$('modal-ok').addEventListener('click', submitModal);
$('modal-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') submitModal();
});

// Periksa update manual: memaksa cek ke GitHub. Gagal (offline) = diam.
$('check-update-btn').addEventListener('click', async () => {
  const btn = $('check-update-btn');
  btn.textContent = 'Memeriksa update…';
  btn.disabled = true;
  try {
    const result = await window.museDashboard.checkUpdate();
    if (result.status === 'update') {
      showToast(`Update tersedia ${result.info.tag}`);
    } else if (result.status === 'up-to-date') {
      showToast('Sudah versi terbaru');
    }
    // 'failed' / 'not-due': diam, sesuai spek Android.
  } finally {
    btn.textContent = 'Periksa update';
    btn.disabled = false;
    await refresh();
  }
});

window.museDashboard.onStateChanged(() => refresh());
window.museDashboard.onOpenAddDialog(() => openModal('add'));
refresh();
