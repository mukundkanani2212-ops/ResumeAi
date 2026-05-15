/* =============================================
   storage.js – Phase 4: LocalStorage Engine
   Handles save, load, auto-save, theme & reset
============================================= */

// ── Storage key ────────────────────────────
const STORAGE_KEY = 'resumeai_v4';

// ── Auto-save debounce timer ────────────────
let _autoSaveTimer = null;


/* ==============================================
   1. COLLECT – Read all current form values
   Returns a plain JS object ready to be stored.
============================================== */
function collectFormData() {
  // Helper: safely get an input value by id
  const g = id => (document.getElementById(id)?.value || '').trim();

  return {
    // -- Personal Information --
    personal: {
      firstName : g('firstName'),
      lastName  : g('lastName'),
      jobTitle  : g('jobTitle'),
      email     : g('email'),
      phone     : g('phone'),
      location  : g('location'),
      linkedin  : g('linkedin'),
      portfolio : g('portfolio'),
    },

    // -- Career Objective --
    objective: g('objective'),

    // -- Skills (array from global `skills` variable in builder.js) --
    skills: typeof skills !== 'undefined' ? [...skills] : [],

    // -- Dynamic lists --
    education      : collectList('educationList',   ['degree','institution','startYear','endYear','grade','desc']),
    experience     : collectList('experienceList',  ['title','company','startDate','endDate','location','desc']),
    projects       : collectList('projectList',     ['name','tech','liveUrl','githubUrl','desc']),
    certifications : collectList('certList',        ['name','org','issueDate','expiryDate','credId']),
    languages      : collectList('languageList',    ['language','proficiency']),

    // -- Progress (which sections were marked saved) --
    savedSections  : typeof savedSections !== 'undefined' ? [...savedSections] : [],

    // -- Theme preference --
    theme: document.body.classList.contains('light-mode') ? 'light' : 'dark',

    // -- Selected template (Phase 5) --
    selectedTemplate: typeof activeTemplate !== 'undefined' ? activeTemplate : 'modern',

    // -- Timestamp --
    savedAt: new Date().toLocaleTimeString(),
  };
}


/* ==============================================
   Helper: Read inputs inside each entry card
   and map them to the supplied field names.
============================================== */
function collectList(listId, fieldNames) {
  const cards  = document.querySelectorAll(`#${listId} .entry-card`);
  const result = [];

  cards.forEach(card => {
    const inputs = card.querySelectorAll('input, textarea, select');
    const entry  = {};
    fieldNames.forEach((name, i) => {
      entry[name] = inputs[i]?.value.trim() || '';
    });
    result.push(entry);
  });

  return result;
}


/* ==============================================
   2. SAVE – Write collected data to LocalStorage
============================================== */
function saveData() {
  try {
    const data = collectFormData();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    showSaveIndicator(data.savedAt);
  } catch (err) {
    console.warn('ResumeAI: Could not save to LocalStorage.', err);
  }
}


/* ==============================================
   3. LOAD – Read LocalStorage and fill the form
============================================== */
function loadData() {
  let data;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;           // Nothing saved yet
    data = JSON.parse(raw);
  } catch (err) {
    console.warn('ResumeAI: Could not parse saved data.', err);
    return false;
  }

  // Helper: set value on an element by id
  const set = (id, val) => {
    const el = document.getElementById(id);
    if (el && val !== undefined) el.value = val;
  };

  // -- Personal Information --
  const p = data.personal || {};
  set('firstName', p.firstName);
  set('lastName',  p.lastName);
  set('jobTitle',  p.jobTitle);
  set('email',     p.email);
  set('phone',     p.phone);
  set('location',  p.location);
  set('linkedin',  p.linkedin);
  set('portfolio', p.portfolio);

  // -- Career Objective --
  set('objective', data.objective);
  // Sync character counter
  const objEl    = document.getElementById('objective');
  const countEl  = document.getElementById('objectiveCount');
  if (objEl && countEl) countEl.textContent = `${objEl.value.length} / 500 characters`;

  // -- Skills --
  if (Array.isArray(data.skills) && data.skills.length) {
    // Reset the global skills array (defined in builder.js)
    skills.length = 0;
    data.skills.forEach(s => { skills.push(s); });
    if (typeof renderTags === 'function') renderTags();
    // Mark used suggestion chips
    data.skills.forEach(s => { if (typeof markSuggestedUsed === 'function') markSuggestedUsed(s); });
  }

  // -- Dynamic Lists --
  // Education
  if (Array.isArray(data.education) && data.education.length) {
    document.getElementById('educationList').innerHTML = '';
    eduCount = 0;
    data.education.forEach(entry => {
      addEducation();
      fillLastCard('educationList', Object.values(entry));
    });
  }

  // Experience
  if (Array.isArray(data.experience) && data.experience.length) {
    document.getElementById('experienceList').innerHTML = '';
    expCount = 0;
    data.experience.forEach(entry => {
      addExperience();
      fillLastCard('experienceList', Object.values(entry));
    });
  }

  // Projects
  if (Array.isArray(data.projects) && data.projects.length) {
    document.getElementById('projectList').innerHTML = '';
    projCount = 0;
    data.projects.forEach(entry => {
      addProject();
      fillLastCard('projectList', Object.values(entry));
    });
  }

  // Certifications
  if (Array.isArray(data.certifications) && data.certifications.length) {
    document.getElementById('certList').innerHTML = '';
    certCount = 0;
    data.certifications.forEach(entry => {
      addCert();
      fillLastCard('certList', Object.values(entry));
    });
  }

  // Languages
  if (Array.isArray(data.languages) && data.languages.length) {
    document.getElementById('languageList').innerHTML = '';
    langCount = 0;
    data.languages.forEach(entry => {
      addLanguage();
      fillLastCard('languageList', Object.values(entry));
    });
  }

  // -- Restore saved section ticks & progress --
  if (Array.isArray(data.savedSections)) {
    data.savedSections.forEach(key => {
      savedSections.add(key);
      const tick = document.getElementById(`tick-${key}`);
      if (tick) tick.classList.add('visible');
    });
    if (typeof updateProgress === 'function') updateProgress();
  }

  // -- Restore theme --
  if (data.theme === 'light') applyTheme('light');

  // -- Restore selected template (Phase 5) --
  // initTemplates() reads this from localStorage directly, so no action needed here.

  return true; // Signal that data was loaded
}


/* ==============================================
   Helper: fill the last entry card in a list
   with the provided values array.
============================================== */
function fillLastCard(listId, values) {
  const cards  = document.querySelectorAll(`#${listId} .entry-card`);
  const card   = cards[cards.length - 1];
  if (!card) return;
  const inputs = card.querySelectorAll('input, textarea, select');
  values.forEach((val, i) => {
    if (inputs[i] && val !== undefined) inputs[i].value = val;
  });
}


/* ==============================================
   4. AUTO-SAVE – Triggered on every input event.
   Debounced to avoid saving on every single keystroke.
============================================== */
function autoSave() {
  clearTimeout(_autoSaveTimer);
  _autoSaveTimer = setTimeout(() => {
    saveData();
  }, 600); // 600ms after user stops typing
}


/* ==============================================
   5. CLEAR – Wipe LocalStorage and reset the form
============================================== */
function clearData() {
  // Confirm before wiping
  if (!confirm('Are you sure you want to clear your resume? This cannot be undone.')) return;

  // Remove from LocalStorage
  localStorage.removeItem(STORAGE_KEY);

  // Reset static fields
  const staticIds = ['firstName','lastName','jobTitle','email','phone','location','linkedin','portfolio','objective'];
  staticIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });

  // Reset character counter
  const countEl = document.getElementById('objectiveCount');
  if (countEl) countEl.textContent = '0 / 500 characters';

  // Reset skills
  skills.length = 0;
  if (typeof renderTags === 'function') renderTags();
  // Unmark all suggestion chips
  document.querySelectorAll('.suggested-chip').forEach(chip => chip.classList.remove('used'));

  // Clear dynamic lists and add one blank entry each
  const listResets = [
    { listId: 'educationList',  addFn: () => addEducation(),  counter: () => { eduCount = 0; } },
    { listId: 'experienceList', addFn: () => addExperience(), counter: () => { expCount = 0; } },
    { listId: 'projectList',    addFn: () => addProject(),    counter: () => { projCount = 0; } },
    { listId: 'certList',       addFn: () => addCert(),       counter: () => { certCount = 0; } },
    { listId: 'languageList',   addFn: () => addLanguage(),   counter: () => { langCount = 0; } },
  ];

  listResets.forEach(({ listId, addFn, counter }) => {
    document.getElementById(listId).innerHTML = '';
    counter();
    addFn();
  });

  // Reset section ticks and progress
  savedSections.clear();
  document.querySelectorAll('.section-tick').forEach(t => t.classList.remove('visible'));
  if (typeof updateProgress === 'function') updateProgress();

  // Reset avatar
  const avatarPreview     = document.getElementById('avatarPreview');
  const avatarPlaceholder = document.getElementById('avatarPlaceholder');
  const avatarRemove      = document.getElementById('avatarRemove');
  const avatarInput       = document.getElementById('avatarInput');
  if (avatarPreview)     { avatarPreview.src = ''; avatarPreview.classList.add('d-none'); }
  if (avatarPlaceholder) avatarPlaceholder.classList.remove('d-none');
  if (avatarRemove)      avatarRemove.classList.add('d-none');
  if (avatarInput)       avatarInput.value = '';

  // Trigger live preview refresh
  if (typeof updateLivePreview === 'function') updateLivePreview();

  // Show notification
  if (typeof showToast === 'function') showToast('🗑️ Resume cleared successfully!', 'error');
  showSaveIndicator('Never');
}


/* ==============================================
   6. THEME – Toggle dark / light mode
============================================== */
function toggleTheme() {
  const isLight = document.body.classList.toggle('light-mode');
  applyTheme(isLight ? 'light' : 'dark');
  autoSave(); // Persist theme preference
}

function applyTheme(mode) {
  const btn  = document.getElementById('themeToggleBtn');
  const body = document.body;

  if (mode === 'light') {
    body.classList.add('light-mode');
    if (btn) btn.innerHTML = '<i class="fa-solid fa-moon me-1"></i>Dark';
  } else {
    body.classList.remove('light-mode');
    if (btn) btn.innerHTML = '<i class="fa-solid fa-sun me-1"></i>Light';
  }
}


/* ==============================================
   7. SAVE INDICATOR – Small "Last saved" text
============================================== */
function showSaveIndicator(timeStr) {
  const el = document.getElementById('lastSavedAt');
  if (el) {
    el.textContent = `Last saved: ${timeStr || 'just now'}`;
    el.classList.add('indicator-flash');
    setTimeout(() => el.classList.remove('indicator-flash'), 1000);
  }
}


/* ==============================================
   8. INIT STORAGE – Called from builder.js DOMContentLoaded
   Wires up auto-save listeners and loads saved data.
============================================== */
function initStorage() {

  // -- Wire auto-save to every form field --
  // Static fields
  const staticIds = ['firstName','lastName','jobTitle','email','phone','location','linkedin','portfolio','objective'];
  staticIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', autoSave);
  });

  // -- Wire Clear Resume button --
  const clearBtn = document.getElementById('clearResumeBtn');
  if (clearBtn) clearBtn.addEventListener('click', clearData);

  // -- Wire Theme Toggle button --
  const themeBtn = document.getElementById('themeToggleBtn');
  if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

  // -- Try loading saved data --
  const loaded = loadData();
  if (loaded) {
    // Show toast after a short delay so the UI is ready
    setTimeout(() => {
      if (typeof showToast === 'function') {
        showToast('📂 Your resume data has been restored!', 'load');
      }
      // Refresh live preview with restored data
      if (typeof updateLivePreview === 'function') updateLivePreview();
    }, 500);
  } else {
    // First visit — show save indicator as "Never"
    showSaveIndicator('Never');
  }
}
