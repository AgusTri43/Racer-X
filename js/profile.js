/* ================================================================
   RACER-X :: PROFILE + SETTINGS EXTENSION
   Runs after hub.js — extends initSettings with Profile tab logic
================================================================ */
(function() {

    const AVATAR_ICONS = [
    { id: 'person',          label: 'Default'    },
    { id: 'sports_motorsports', label: 'Helmet'  },
    { id: 'directions_car',  label: 'Car'        },
    { id: 'speed',           label: 'Speed'      },
    { id: 'emoji_events',    label: 'Trophy'     },
    { id: 'star',            label: 'Star'       },
    { id: 'flag',            label: 'Flag'       },
    { id: 'bolt',            label: 'Bolt'       },
    { id: 'local_fire_department', label: 'Fire' },
    { id: 'psychology',      label: 'Mind'       },
    { id: 'track_changes',   label: 'Track'      },
    { id: 'settings_suggest',label: 'Tune'       },
  ];

  const ROLES = [
    { id: 'casual-driver',   label: 'Casual Driver',   icon: 'directions_car'   },
    { id: 'sim-racer',       label: 'Sim Racer',        icon: 'sports_esports'  },
    { id: 'data-engineer',   label: 'Data Engineer',    icon: 'analytics'        },
    { id: 'race-engineer',   label: 'Race Engineer',    icon: 'engineering'      },
    { id: 'team-manager',    label: 'Team Manager',     icon: 'groups'           },
    { id: 'track-day',       label: 'Track Day Driver', icon: 'flag'             },
    { id: 'custom',          label: 'Custom',           icon: 'edit'             },
  ];

    const STORAGE_KEY = 'rcx_profile';
  const DEFAULT_PROFILE = { username: 'NEROGIZ', avatar: 'person', role: 'casual-driver' };

  function loadProfile() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || DEFAULT_PROFILE; }
    catch { return DEFAULT_PROFILE; }
  }
  function saveProfile(p) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  }

    function randId() {
    const L = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    return 'RCX-' + L[Math.random()*L.length|0] + L[Math.random()*L.length|0]
           + (Math.random()*9000+1000|0);
  }
  const SESSION_ID = randId();

    function applyProfile(p) {
    let roleLabel;
    if (p.role === 'custom' && p.customRole) {
      roleLabel = p.customRole.toUpperCase();
    } else {
      const role = ROLES.find(r => r.id === p.role) || ROLES[0];
      roleLabel = role.label.toUpperCase();
    }
    const name = (p.username || 'NEROGIZ').toUpperCase();

    // Topbar chip
    const uname = document.getElementById('topbar-username');
    const uicon = document.getElementById('topbar-avatar-icon');
    if (uname) uname.textContent = name;
    if (uicon) uicon.textContent = p.avatar || 'person';

    // Status bar
    const sRole = document.getElementById('status-role');
    const sId   = document.getElementById('status-driver-id');
    if (sRole) sRole.textContent = roleLabel;
    if (sId)   sId.textContent   = 'ID: ' + SESSION_ID;
  }

    function initTabs() {
    document.querySelectorAll('.rcx-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.rcx-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.rcx-tab-panel').forEach(p => p.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById('tab-' + tab.dataset.tab)?.classList.add('active');
      });
    });
  }

    let draftAvatar = null;
  function buildAvatarGrid(currentAvatar) {
    const grid = document.getElementById('avatar-grid');
    if (!grid) return;
    grid.innerHTML = AVATAR_ICONS.map(a => `
      <button class="avatar-opt ${a.id === currentAvatar ? 'selected' : ''}" data-icon="${a.id}" title="${a.label}">
        <span class="material-symbols-outlined">${a.id}</span>
      </button>
    `).join('');
    grid.querySelectorAll('.avatar-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        grid.querySelectorAll('.avatar-opt').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        draftAvatar = btn.dataset.icon;
        updatePreview();
      });
    });
  }

    let draftRole = null;
  let draftCustomRole = '';
  function buildRoleGrid(currentRole, currentCustomRole) {
    const grid = document.getElementById('role-grid');
    if (!grid) return;
    grid.innerHTML = ROLES.map(r => `
      <button class="rcx-role-opt ${r.id === 'custom' ? 'full-width' : ''} ${r.id === currentRole ? 'selected' : ''}" data-role="${r.id}">
        <span class="material-symbols-outlined">${r.icon}</span>
        ${r.id === 'custom' ? 'Custom Role' : r.label}
      </button>
    `).join('');

    // Show/hide custom input based on current selection
    const customInput = document.getElementById('custom-role-input');
    if (customInput) {
      if (currentRole === 'custom') {
        customInput.classList.add('visible');
        customInput.value = currentCustomRole || draftCustomRole || '';
      } else {
        customInput.classList.remove('visible');
      }
      customInput.addEventListener('input', () => {
        draftCustomRole = customInput.value;
        updatePreview();
      });
    }

    grid.querySelectorAll('.rcx-role-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        grid.querySelectorAll('.rcx-role-opt').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        draftRole = btn.dataset.role;
        const ci = document.getElementById('custom-role-input');
        if (ci) {
          if (draftRole === 'custom') { ci.classList.add('visible'); ci.focus(); }
          else { ci.classList.remove('visible'); }
        }
        updatePreview();
      });
    });
  }

    function updatePreview() {
    const input   = document.getElementById('profile-username-input');
    const rawName = (input?.value || '').trim();
    const name    = rawName.toUpperCase() || 'NEROGIZ';

    const icon   = draftAvatar || loadProfile().avatar || 'person';
    const roleId = draftRole   || loadProfile().role   || 'casual-driver';

    let roleLabel;
    if (roleId === 'custom') {
      const ci = document.getElementById('custom-role-input');
      roleLabel = (ci?.value || draftCustomRole || 'CUSTOM ROLE').toUpperCase();
    } else {
      const role = ROLES.find(r => r.id === roleId) || ROLES[0];
      roleLabel = role.label.toUpperCase();
    }

    const pName = document.getElementById('preview-username');
    const pRole = document.getElementById('preview-role');
    const pIcon = document.getElementById('preview-avatar-icon');
    if (pName) pName.textContent = name;
    if (pRole) pRole.textContent = roleLabel;
    if (pIcon) pIcon.textContent = icon;
  }

    function initUsernameInput(currentName) {
    const input   = document.getElementById('profile-username-input');
    const counter = document.getElementById('username-char-count');
    if (!input) return;

    // Remove previous listener by cloning
    const fresh = input.cloneNode(true);
    input.parentNode.replaceChild(fresh, input);

    fresh.value = currentName;
    if (counter) counter.textContent = `${currentName.length}/20`;

    fresh.addEventListener('input', () => {
      // Allow letters, numbers, spaces, underscores only
      fresh.value = fresh.value.replace(/[^a-zA-Z0-9 _]/g, '');
      if (counter) counter.textContent = `${fresh.value.length}/20`;
      updatePreview();
    });
  }

    function initSaveBtn() {
    document.getElementById('profile-save-btn')?.addEventListener('click', () => {
      const inputEl = document.getElementById('profile-username-input');
      const name    = (inputEl?.value || '').trim().toUpperCase() || 'NEROGIZ';
      const avatar  = draftAvatar || loadProfile().avatar;
      const role    = draftRole   || loadProfile().role;
      const ci      = document.getElementById('custom-role-input');
      const customRole = (ci?.value || '').trim() || loadProfile().customRole || '';

      const p = { username: name, avatar, role, customRole };
      saveProfile(p);
      applyProfile(p);

      // Flash save button
      const btn = document.getElementById('profile-save-btn');
      if (btn) {
        btn.innerHTML = '<span class="material-symbols-outlined">check_circle</span> PROFILE SAVED';
        btn.style.background = 'rgba(74,222,128,0.12)';
        btn.style.borderColor = 'rgba(74,222,128,0.45)';
        btn.style.color = '#4ade80';
        setTimeout(() => {
          btn.innerHTML = '<span class="material-symbols-outlined">save</span> APPLY PROFILE';
          btn.style.background = '';
          btn.style.borderColor = '';
          btn.style.color = '';
        }, 2000);
      }
    });
  }

    function patchSettingsOpen() {
    const origBtn = document.getElementById('btn-settings');
    if (!origBtn) return;
    origBtn.addEventListener('click', () => {
      const p = loadProfile();
      draftAvatar     = p.avatar;
      draftRole       = p.role;
      draftCustomRole = p.customRole || '';
      initUsernameInput(p.username);
      buildAvatarGrid(p.avatar);
      buildRoleGrid(p.role, p.customRole);
      updatePreview();
    }, true);
  }

    function init() {
    const p = loadProfile();
    applyProfile(p);

    // Set session ID regardless
    const sId = document.getElementById('status-driver-id');
    if (sId) sId.textContent = 'ID: ' + SESSION_ID;

    initTabs();
    initSaveBtn();
    patchSettingsOpen();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
