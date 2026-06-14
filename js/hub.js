/* ============================================================
   RACER-X :: HUB JS  v3
   Timezone auto-detect, picker, settings, window controls
   ============================================================ */

const TIMEZONES = [
  { tz: 'Pacific/Midway',        label: 'Midway Island',       region: 'MDW' },
  { tz: 'Pacific/Honolulu',      label: 'Hawaii',               region: 'HAW' },
  { tz: 'America/Anchorage',     label: 'Alaska',               region: 'ANC' },
  { tz: 'America/Los_Angeles',   label: 'Los Angeles / PDT',    region: 'LAX' },
  { tz: 'America/Denver',        label: 'Denver / MDT',         region: 'DEN' },
  { tz: 'America/Chicago',       label: 'Chicago / CDT',        region: 'CHI' },
  { tz: 'America/New_York',      label: 'New York / EDT',       region: 'NYC' },
  { tz: 'America/Sao_Paulo',     label: 'São Paulo',            region: 'GRU' },
  { tz: 'Atlantic/Azores',       label: 'Azores',               region: 'AZR' },
  { tz: 'Europe/London',         label: 'London / GMT',         region: 'LHR' },
  { tz: 'Europe/Paris',          label: 'Paris / CET',          region: 'CDG' },
  { tz: 'Europe/Berlin',         label: 'Berlin / CET',         region: 'BER' },
  { tz: 'Europe/Moscow',         label: 'Moscow',               region: 'SVO' },
  { tz: 'Asia/Dubai',            label: 'Dubai / GST',          region: 'DXB' },
  { tz: 'Asia/Karachi',          label: 'Karachi / PKT',        region: 'KHI' },
  { tz: 'Asia/Kolkata',          label: 'India / IST',          region: 'DEL' },
  { tz: 'Asia/Dhaka',            label: 'Dhaka / BST',          region: 'DAC' },
  { tz: 'Asia/Bangkok',          label: 'Bangkok / ICT',        region: 'BKK' },
  { tz: 'Asia/Jakarta',          label: 'Jakarta / WIB',        region: 'JKT' },
  { tz: 'Asia/Singapore',        label: 'Singapore / SGT',      region: 'SIN' },
  { tz: 'Asia/Shanghai',         label: 'Shanghai / CST',       region: 'PVG' },
  { tz: 'Asia/Tokyo',            label: 'Tokyo / JST',          region: 'TYO' },
  { tz: 'Asia/Seoul',            label: 'Seoul / KST',          region: 'ICN' },
  { tz: 'Australia/Sydney',      label: 'Sydney / AEDT',        region: 'SYD' },
  { tz: 'Pacific/Auckland',      label: 'Auckland / NZDT',      region: 'AKL' },
];

function getTzOffset(tz) {
  try {
    const now = new Date();
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    const local = new Date(now.toLocaleString('en-US', { timeZone: tz }));
    const offsetMs = local - new Date(now.toLocaleString('en-US', { timeZone: 'UTC' }));
    const h = Math.floor(Math.abs(offsetMs) / 3600000);
    const m = Math.floor((Math.abs(offsetMs) % 3600000) / 60000);
    const sign = offsetMs >= 0 ? '+' : '-';
    return `UTC${sign}${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
  } catch { return 'UTC'; }
}

let currentTz      = Intl.DateTimeFormat().resolvedOptions().timeZone;
let detectedTz     = currentTz;
let clockInterval  = null;
let gridVisible    = true;

function detectTimezone() {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  detectedTz = tz;

  const match = TIMEZONES.find(t => t.tz === tz);
  const regionEl = document.getElementById('hud-region');
  const detectedText = document.getElementById('tz-detected-text');

  if (match) {
    if (regionEl) regionEl.textContent = match.region;
    if (detectedText) detectedText.textContent = `${match.label} — ${getTzOffset(tz)}`;
  } else {
    // Fallback: extract city from tz string like "Asia/Jakarta" → "JAKARTA"
    const city = tz.split('/').pop().replace(/_/g,' ').toUpperCase().slice(0,8);
    if (regionEl) regionEl.textContent = city;
    if (detectedText) detectedText.textContent = `${tz} — ${getTzOffset(tz)}`;
  }
}

function startClock() {
  const el = document.getElementById('hud-clock-time');
  if (clockInterval) clearInterval(clockInterval);
  function tick() {
    if (!el) return;
    const now  = new Date();
    const local = new Date(now.toLocaleString('en-US', { timeZone: currentTz }));
    const hh = String(local.getHours()).padStart(2,'0');
    const mm = String(local.getMinutes()).padStart(2,'0');
    const ss = String(local.getSeconds()).padStart(2,'0');
    const ms = String(Math.floor(local.getMilliseconds() / 10)).padStart(2,'0');
    el.textContent = `${hh}:${mm}:${ss}.${ms}`;
  }
  tick();
  clockInterval = setInterval(tick, 50);
}

function startLatency() {
  const el = document.getElementById('status-latency');
  function update() {
    if (!el) return;
    const ms = Math.floor(Math.random() * 15) + 8;
    el.innerHTML = `<span class="material-symbols-outlined" style="font-size:12px;">signal_cellular_alt</span> LATENCY: ${ms}MS`;
  }
  update();
  setInterval(update, 3200);
}

function buildTzList(filter = '') {
  const list = document.getElementById('tz-list');
  if (!list) return;
  const q = filter.toLowerCase();
  const filtered = TIMEZONES.filter(t =>
    t.label.toLowerCase().includes(q) ||
    t.region.toLowerCase().includes(q) ||
    t.tz.toLowerCase().includes(q)
  );
  list.innerHTML = filtered.map(t => `
    <div class="rcx-tz-item ${t.tz === currentTz ? 'selected' : ''}" data-tz="${t.tz}" data-region="${t.region}">
      <span class="rcx-tz-item__name">${t.label}</span>
      <span class="rcx-tz-item__offset">${getTzOffset(t.tz)}</span>
    </div>
  `).join('');

  list.querySelectorAll('.rcx-tz-item').forEach(item => {
    item.addEventListener('click', () => {
      currentTz = item.dataset.tz;
      const regionEl = document.getElementById('hud-region');
      if (regionEl) regionEl.textContent = item.dataset.region;
      startClock();
      buildTzList(filter);
    });
  });
}

function openTzModal() {
  const modal = document.getElementById('tz-modal');
  if (!modal) return;
  modal.classList.remove('hidden');
  buildTzList();
  document.getElementById('tz-search')?.focus();
}

function closeTzModal() {
  document.getElementById('tz-modal')?.classList.add('hidden');
}

function initTzModal() {
  document.getElementById('clock-widget')?.addEventListener('click', openTzModal);
  document.getElementById('tz-close')?.addEventListener('click', closeTzModal);
  document.getElementById('tz-backdrop')?.addEventListener('click', closeTzModal);

  document.getElementById('tz-search')?.addEventListener('input', (e) => {
    buildTzList(e.target.value);
  });

  document.getElementById('tz-use-detected')?.addEventListener('click', () => {
    currentTz = detectedTz;
    const match = TIMEZONES.find(t => t.tz === detectedTz);
    const regionEl = document.getElementById('hud-region');
    if (regionEl && match) regionEl.textContent = match.region;
    startClock();
    buildTzList();
  });
}

const BG_PRESETS = [
  { id: 'hero',    label: 'Default',   path: '../assets/images/hero.jpg',   color: '#1a1a1a' },
  { id: 'dark',    label: 'Dark',      path: null,                           color: '#0a0a0a' },
  { id: 'grid',    label: 'Grid Only', path: null,                           color: '#0d0d10' },
  { id: 'custom',  label: 'Custom',    path: null,                           color: '#111116' },
];

let activePreset = 'hero';

function buildBgPresets() {
  const container = document.getElementById('bg-presets');
  if (!container) return;
  container.innerHTML = BG_PRESETS.map(p => `
    <button class="bg-preset-btn ${p.id === activePreset ? 'active' : ''}"
      data-preset="${p.id}"
      style="background-color:${p.color};${p.path ? `background-image:url('${p.path}')` : ''}">
      <div class="bg-preset-btn__label">${p.label}</div>
    </button>
  `).join('');

  container.querySelectorAll('.bg-preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const preset = BG_PRESETS.find(p => p.id === btn.dataset.preset);
      if (!preset) return;
      activePreset = preset.id;
      applyBgPreset(preset);
      buildBgPresets();
    });
  });
}

function applyBgPreset(preset) {
  const img = document.getElementById('bg-image');
  if (!img) return;
  if (preset.path) {
    img.src = preset.path;
    img.style.display = '';
  } else {
    img.style.display = 'none';
  }
}

function initSettings() {
  document.getElementById('btn-settings')?.addEventListener('click', () => {
    document.getElementById('settings-modal')?.classList.remove('hidden');
    buildBgPresets();
  });
  document.getElementById('settings-close')?.addEventListener('click', () => {
    document.getElementById('settings-modal')?.classList.add('hidden');
  });
  document.getElementById('settings-backdrop')?.addEventListener('click', () => {
    document.getElementById('settings-modal')?.classList.add('hidden');
  });

  // Opacity slider
  const opacitySlider = document.getElementById('bg-opacity');
  const opacityVal    = document.getElementById('bg-opacity-val');
  opacitySlider?.addEventListener('input', () => {
    const v = opacitySlider.value;
    const img = document.getElementById('bg-image');
    if (img) img.style.opacity = (v / 100).toString();
    if (opacityVal) opacityVal.textContent = `${v}%`;
  });

  // Custom upload
  document.getElementById('bg-upload-input')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = document.getElementById('bg-image');
    if (img) { img.src = url; img.style.display = ''; }
    activePreset = 'custom';
    buildBgPresets();
  });

  // Grid toggle
  document.getElementById('toggle-grid')?.addEventListener('click', (e) => {
    const btn = e.currentTarget;
    gridVisible = !gridVisible;
    btn.classList.toggle('active', gridVisible);
    document.querySelectorAll('.hud-grid').forEach(el => {
      el.style.opacity = gridVisible ? '0.2' : '0';
    });
  });
}

function initWindowControls() {
  const bridge = window.rcxBridge;
  if (!bridge) return;

  document.getElementById('btn-min')  ?.addEventListener('click', () => bridge.minimize());
  document.getElementById('btn-max')  ?.addEventListener('click', () => bridge.maximize());
  document.getElementById('btn-close')?.addEventListener('click', () => bridge.close());

  const syncMax = (isMax) => {
    const btn = document.getElementById('btn-max');
    if (!btn) return;
    btn.classList.toggle('is-maximized', isMax);
    btn.title = isMax ? 'Restore' : 'Maximize';
  };
  bridge.isMaximized().then(syncMax);
  bridge.onMaximized(syncMax);
}

function initDock() {
  document.querySelectorAll('.dock-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      document.querySelectorAll('.dock-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
    });
  });
}

function initModuleCards() {
  document.querySelectorAll('[data-module]').forEach(card => {
    card.addEventListener('click', () => console.log('[RCX] Module:', card.dataset.module));
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') card.click(); });
  });
}

function initKeyboard() {
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeTzModal();
      document.getElementById('settings-modal')?.classList.add('hidden');
    }
  });
}

function initHub() {
  detectTimezone();
  startClock();
  startLatency();
  initTzModal();
  initSettings();
  initWindowControls();
  initDock();
  initModuleCards();
  initKeyboard();
}

document.readyState === 'loading'
  ? document.addEventListener('DOMContentLoaded', initHub)
  : initHub();