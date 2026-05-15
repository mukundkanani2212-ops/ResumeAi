/* =============================================
   builder.js – Phase 2 + 3 + 4 + 5
   Form interactivity · Live Preview
   LocalStorage (storage.js) · Templates (templates.js)
============================================= */

// ── State ──────────────────────────────────
let eduCount = 0, expCount = 0, projCount = 0, certCount = 0, langCount = 0;
let skills = [];
const savedSections = new Set();

const tips = [
  'Use strong action verbs like "Built", "Led", "Improved".',
  'Quantify achievements: "Increased sales by 30%".',
  'Tailor your resume for each job application.',
  'Keep it to 1–2 pages max.',
  'A photo is optional — skip it for US applications.',
];

// ── DOM Ready ──────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initSidebar();
  initAvatarUpload();
  initCharCounter();
  initSkillInput();
  renderSuggested();
  initMobileSidebar();
  initPreviewBtn();
  initFinish();
  initTogglePreview();
  rotateTip();

  // Default entries
  addEducation();
  addExperience();
  addProject();
  addCert();
  addLanguage();

  // AI Suggest - Wired to ai.js panel
  const aiBtn = document.getElementById('aiSuggestBtn');
  if (aiBtn) aiBtn.addEventListener('click', () => {
    // Detect role and show suggestions
    const role = document.getElementById('jobTitle').value || 'frontend';
    if (typeof showAISuggestionPanel === 'function') {
      showAISuggestionPanel(role.toLowerCase().includes('data') ? 'data' : 'frontend');
    }
  });

  // Phase 3: boot live preview
  initLivePreview();

  // Phase 4: LocalStorage
  initStorage();

  // Phase 5: Templates
  initTemplates();
});


/* ==============================================
   SIDEBAR
============================================== */
function initSidebar() {
  const items = document.querySelectorAll('.nav-item-s');
  items.forEach(item => {
    item.addEventListener('click', () => {
      items.forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      const target = document.getElementById('section-' + item.dataset.target);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.getElementById('builderSidebar').classList.remove('open');
      document.getElementById('sidebarOverlay').classList.remove('active');
    });
  });

  const sections = document.querySelectorAll('.form-section');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const id = e.target.id.replace('section-', '');
        items.forEach(i => i.classList.toggle('active', i.dataset.target === id));
      }
    });
  }, { threshold: 0.4 });
  sections.forEach(s => observer.observe(s));
}

function initMobileSidebar() {
  const toggle  = document.getElementById('sidebarToggle');
  const sidebar = document.getElementById('builderSidebar');
  const overlay = document.getElementById('sidebarOverlay');
  toggle.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay.classList.toggle('active');
  });
  overlay.addEventListener('click', () => {
    sidebar.classList.remove('open');
    overlay.classList.remove('active');
  });
}

// Toggle live preview panel on mobile
function initTogglePreview() {
  const btn   = document.getElementById('togglePreviewBtn');
  const panel = document.getElementById('livePreviewPanel');
  if (!btn || !panel) return;
  btn.addEventListener('click', () => {
    panel.classList.toggle('panel-visible');
    btn.innerHTML = panel.classList.contains('panel-visible')
      ? '<i class="fa-solid fa-pen me-1"></i>Edit'
      : '<i class="fa-solid fa-eye me-1"></i>Preview';
  });
}


/* ==============================================
   AVATAR UPLOAD
============================================== */
function initAvatarUpload() {
  const wrap        = document.getElementById('avatarWrap');
  const input       = document.getElementById('avatarInput');
  const preview     = document.getElementById('avatarPreview');
  const placeholder = document.getElementById('avatarPlaceholder');
  const removeBtn   = document.getElementById('avatarRemove');

  wrap.addEventListener('click', e => {
    if (e.target !== removeBtn && !removeBtn.contains(e.target)) input.click();
  });

  input.addEventListener('change', () => {
    const file = input.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { showToast('Image must be under 2MB.', 'error'); return; }
    const reader = new FileReader();
    reader.onload = ev => {
      preview.src = ev.target.result;
      preview.classList.remove('d-none');
      placeholder.classList.add('d-none');
      removeBtn.classList.remove('d-none');
      updateLivePreview(); // Phase 3 trigger
    };
    reader.readAsDataURL(file);
  });

  removeBtn.addEventListener('click', e => {
    e.stopPropagation();
    preview.src = '';
    preview.classList.add('d-none');
    placeholder.classList.remove('d-none');
    removeBtn.classList.add('d-none');
    input.value = '';
    updateLivePreview(); // Phase 3 trigger
  });
}


/* ==============================================
   CHAR COUNTER
============================================== */
function initCharCounter() {
  const ta    = document.getElementById('objective');
  const count = document.getElementById('objectiveCount');
  const max   = 500;
  ta.addEventListener('input', () => {
    const len = ta.value.length;
    count.textContent = `${len} / ${max} characters`;
    count.style.color = len > max ? '#f472b6' : '#94a3b8';
    if (len > max) ta.value = ta.value.substring(0, max);
  });
}


/* ==============================================
   AI SUGGEST
============================================== */
/** AI Suggestion Proxy - delegates to ai.js if available */
function aiSuggest() {
  if (typeof showAISuggestionPanel === 'function') {
    const title = (document.getElementById('jobTitle')?.value || '').toLowerCase();
    let cat = 'frontend';
    if (title.includes('data')) cat = 'data';
    else if (title.includes('design')) cat = 'design';
    else if (title.includes('back')) cat = 'backend';
    showAISuggestionPanel(cat);
    showToast('✨ AI Insights Panel opened!');
  }
}


/* ==============================================
   SKILL TAGS
============================================== */
const suggestedList = ['JavaScript','React','Node.js','Python','TypeScript','HTML/CSS','SQL','Git','Figma','AWS','Docker','REST APIs','Vue.js','GraphQL','Java','C++'];

function initSkillInput() {
  const input = document.getElementById('skillInput');
  input.addEventListener('keydown', e => {
    if (['Enter', ','].includes(e.key)) {
      e.preventDefault();
      addSkill(input.value.trim().replace(/,$/, ''));
      input.value = '';
    }
    if (e.key === 'Backspace' && input.value === '' && skills.length) {
      removeSkill(skills[skills.length - 1]);
    }
  });
  document.getElementById('tagWrap').addEventListener('click', () => input.focus());
}

function addSkill(val) {
  if (!val || skills.includes(val)) return;
  skills.push(val);
  renderTags();
  markSuggestedUsed(val);
  updateLivePreview();
  autoSave(); // Phase 4: persist skills
}

function removeSkill(val) {
  skills = skills.filter(s => s !== val);
  renderTags();
  unmarkSuggested(val);
  updateLivePreview();
  autoSave(); // Phase 4: persist skills
}

function renderTags() {
  const container = document.getElementById('tagsContainer');
  container.innerHTML = skills.map(s => `
    <span class="skill-tag-item">
      ${s}
      <button onclick="removeSkill('${s}')" title="Remove">&times;</button>
    </span>`).join('');
}

function renderSuggested() {
  const wrap = document.getElementById('suggestedSkills');
  wrap.innerHTML = suggestedList.map(s => `
    <button class="suggested-chip" id="chip-${s.replace(/[^a-z]/gi,'')}" onclick="addSkill('${s}')">${s}</button>
  `).join('');
}

function markSuggestedUsed(val) {
  const chip = document.getElementById('chip-' + val.replace(/[^a-z]/gi,''));
  if (chip) chip.classList.add('used');
}
function unmarkSuggested(val) {
  const chip = document.getElementById('chip-' + val.replace(/[^a-z]/gi,''));
  if (chip) chip.classList.remove('used');
}


/* ==============================================
   DYNAMIC ENTRY BUILDERS
============================================== */

function addEducation() {
  const id  = ++eduCount;
  const div = document.createElement('div');
  div.className = 'entry-card'; div.id = `edu-${id}`;
  div.innerHTML = `
    <div class="entry-card-header">
      <span class="entry-label"><i class="fa-solid fa-graduation-cap me-2"></i>Education #${id}</span>
      <button class="btn-remove-entry" onclick="removeEntry('edu-${id}')"><i class="fa-solid fa-trash-can me-1"></i>Remove</button>
    </div>
    <div class="row g-3">
      <div class="col-md-6"><label class="form-label">Degree / Qualification</label>
        <input type="text" class="form-control fc-custom" placeholder="e.g. B.Sc. Computer Science" /></div>
      <div class="col-md-6"><label class="form-label">Institution</label>
        <input type="text" class="form-control fc-custom" placeholder="e.g. MIT" /></div>
      <div class="col-md-4"><label class="form-label">Start Year</label>
        <input type="text" class="form-control fc-custom" placeholder="2019" /></div>
      <div class="col-md-4"><label class="form-label">End Year</label>
        <input type="text" class="form-control fc-custom" placeholder="2023 or Present" /></div>
      <div class="col-md-4"><label class="form-label">Grade / GPA</label>
        <input type="text" class="form-control fc-custom" placeholder="3.8 / 4.0" /></div>
      <div class="col-12"><label class="form-label">Description (optional)</label>
        <textarea class="form-control fc-custom" rows="2" placeholder="Relevant coursework, activities, honours..."></textarea></div>
    </div>`;
  document.getElementById('educationList').appendChild(div);
  attachLiveListeners(div);
}

function addExperience() {
  const id  = ++expCount;
  const div = document.createElement('div');
  div.className = 'entry-card'; div.id = `exp-${id}`;
  div.innerHTML = `
    <div class="entry-card-header">
      <span class="entry-label"><i class="fa-solid fa-briefcase me-2"></i>Experience #${id}</span>
      <button class="btn-remove-entry" onclick="removeEntry('exp-${id}')"><i class="fa-solid fa-trash-can me-1"></i>Remove</button>
    </div>
    <div class="row g-3">
      <div class="col-md-6"><label class="form-label">Job Title</label>
        <input type="text" class="form-control fc-custom" placeholder="e.g. Frontend Developer" /></div>
      <div class="col-md-6"><label class="form-label">Company</label>
        <input type="text" class="form-control fc-custom" placeholder="e.g. Google" /></div>
      <div class="col-md-4"><label class="form-label">Start Date</label>
        <input type="text" class="form-control fc-custom" placeholder="Jan 2021" /></div>
      <div class="col-md-4"><label class="form-label">End Date</label>
        <input type="text" class="form-control fc-custom" placeholder="Dec 2023 or Present" /></div>
      <div class="col-md-4"><label class="form-label">Location</label>
        <input type="text" class="form-control fc-custom" placeholder="Remote / New York" /></div>
      <div class="col-12"><label class="form-label">Responsibilities &amp; Achievements</label>
        <textarea class="form-control fc-custom" rows="3" placeholder="• Built a dashboard that reduced reporting time by 40%&#10;• Led a team of 5 engineers..."></textarea></div>
    </div>`;
  document.getElementById('experienceList').appendChild(div);
  attachLiveListeners(div);
}

function addProject() {
  const id  = ++projCount;
  const div = document.createElement('div');
  div.className = 'entry-card'; div.id = `proj-${id}`;
  div.innerHTML = `
    <div class="entry-card-header">
      <span class="entry-label"><i class="fa-solid fa-diagram-project me-2"></i>Project #${id}</span>
      <button class="btn-remove-entry" onclick="removeEntry('proj-${id}')"><i class="fa-solid fa-trash-can me-1"></i>Remove</button>
    </div>
    <div class="row g-3">
      <div class="col-md-6"><label class="form-label">Project Name</label>
        <input type="text" class="form-control fc-custom" placeholder="e.g. AI Resume Builder" /></div>
      <div class="col-md-6"><label class="form-label">Tech Stack</label>
        <input type="text" class="form-control fc-custom" placeholder="React, Node.js, MongoDB" /></div>
      <div class="col-md-6"><label class="form-label">Live URL</label>
        <input type="url" class="form-control fc-custom" placeholder="https://myproject.com" /></div>
      <div class="col-md-6"><label class="form-label">GitHub URL</label>
        <input type="url" class="form-control fc-custom" placeholder="https://github.com/user/repo" /></div>
      <div class="col-12"><label class="form-label">Description</label>
        <textarea class="form-control fc-custom" rows="2" placeholder="Briefly describe what the project does and your role..."></textarea></div>
    </div>`;
  document.getElementById('projectList').appendChild(div);
  attachLiveListeners(div);
}

function addCert() {
  const id  = ++certCount;
  const div = document.createElement('div');
  div.className = 'entry-card'; div.id = `cert-${id}`;
  div.innerHTML = `
    <div class="entry-card-header">
      <span class="entry-label"><i class="fa-solid fa-certificate me-2"></i>Certification #${id}</span>
      <button class="btn-remove-entry" onclick="removeEntry('cert-${id}')"><i class="fa-solid fa-trash-can me-1"></i>Remove</button>
    </div>
    <div class="row g-3">
      <div class="col-md-6"><label class="form-label">Certificate Name</label>
        <input type="text" class="form-control fc-custom" placeholder="e.g. AWS Solutions Architect" /></div>
      <div class="col-md-6"><label class="form-label">Issuing Organization</label>
        <input type="text" class="form-control fc-custom" placeholder="e.g. Amazon Web Services" /></div>
      <div class="col-md-4"><label class="form-label">Issue Date</label>
        <input type="text" class="form-control fc-custom" placeholder="Mar 2023" /></div>
      <div class="col-md-4"><label class="form-label">Expiry Date</label>
        <input type="text" class="form-control fc-custom" placeholder="Mar 2026 or N/A" /></div>
      <div class="col-md-4"><label class="form-label">Credential ID</label>
        <input type="text" class="form-control fc-custom" placeholder="Optional" /></div>
    </div>`;
  document.getElementById('certList').appendChild(div);
  attachLiveListeners(div);
}

function addLanguage() {
  const id  = ++langCount;
  const div = document.createElement('div');
  div.className = 'entry-card'; div.id = `lang-${id}`;
  div.innerHTML = `
    <div class="entry-card-header">
      <span class="entry-label"><i class="fa-solid fa-language me-2"></i>Language #${id}</span>
      <button class="btn-remove-entry" onclick="removeEntry('lang-${id}')"><i class="fa-solid fa-trash-can me-1"></i>Remove</button>
    </div>
    <div class="row g-3">
      <div class="col-md-6"><label class="form-label">Language</label>
        <input type="text" class="form-control fc-custom" placeholder="e.g. Spanish" /></div>
      <div class="col-md-6"><label class="form-label">Proficiency</label>
        <select class="proficiency-select fc-custom">
          <option value="">Select level...</option>
          <option>Native / Bilingual</option>
          <option>Fluent</option>
          <option>Advanced</option>
          <option>Intermediate</option>
          <option>Basic</option>
        </select>
      </div>
    </div>`;
  document.getElementById('languageList').appendChild(div);
  attachLiveListeners(div);
}

function removeEntry(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.style.cssText = 'opacity:0;transform:scale(0.95);transition:0.2s ease';
  setTimeout(() => { el.remove(); updateLivePreview(); autoSave(); }, 200); // Phase 4
}


/* ==============================================
   SAVE SECTION + PROGRESS
============================================== */
function saveSection(key, formId) {
  if (formId) {
    const form = document.getElementById(formId);
    if (!form.checkValidity()) {
      form.classList.add('was-validated');
      showToast('Please fill required fields.', 'error');
      return;
    }
    form.classList.remove('was-validated');
  }
  savedSections.add(key);
  document.getElementById(`tick-${key}`).classList.add('visible');
  updateProgress();
  showToast(`✅ ${key.charAt(0).toUpperCase() + key.slice(1)} saved!`);
  autoSave(); // Phase 4: persist section save state

  const order = ['personal','objective','education','skills','experience','projects','certifications','languages'];
  const next  = order[order.indexOf(key) + 1];
  if (next) {
    setTimeout(() => {
      document.getElementById('section-' + next)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.querySelectorAll('.nav-item-s').forEach(i => i.classList.toggle('active', i.dataset.target === next));
    }, 400);
  }
}

function updateProgress() {
  const pct = Math.round((savedSections.size / 8) * 100);
  document.getElementById('progressBar').style.width = pct + '%';
  document.getElementById('progressPct').textContent = pct + '%';
}


/* ==============================================
   TOAST
============================================== */
function showToast(msg, type = 'success') {
  const toast = document.getElementById('saveToast');
  document.getElementById('toastMsg').textContent = msg;
  // Color the border based on message type
  const colors = {
    error  : 'rgba(239,68,68,0.5)',   // red
    load   : 'rgba(6,182,212,0.5)',   // teal – data loaded
    success: 'rgba(99,102,241,0.4)',  // indigo – default
  };
  toast.style.borderColor = colors[type] || colors.success;
  new bootstrap.Toast(toast, { delay: 3500 }).show();
}


/* ==============================================
   ROTATING TIPS
============================================== */
function rotateTip() {
  let i = 0;
  setInterval(() => {
    i = (i + 1) % tips.length;
    const el = document.getElementById('tipText');
    el.style.transition = 'opacity 0.3s ease';
    el.style.opacity = '0';
    setTimeout(() => { el.textContent = tips[i]; el.style.opacity = '1'; }, 300);
  }, 5000);
}


/* ==============================================
   FULL PREVIEW MODAL (Preview button)
============================================== */
function initPreviewBtn() {
  document.getElementById('previewBtn').addEventListener('click', openFullPreview);
  // Download wiring is now handled via onclick="downloadPDF()" in HTML (Phase 7)
}

function openFullPreview() {
  // Clone the live resume paper into the modal
  const paper = document.getElementById('resumePaper');
  const wrap  = document.getElementById('resumePreviewWrap');
  wrap.innerHTML = '';
  wrap.appendChild(paper.cloneNode(true));
  new bootstrap.Modal(document.getElementById('previewModal')).show();
}


/* ==============================================
   FINISH BUTTON
============================================== */
function initFinish() {
  document.getElementById('finishBtn').addEventListener('click', () => {
    saveSection('languages', null);
    setTimeout(() => {
      showToast('🎉 Resume complete! Opening preview...');
      setTimeout(openFullPreview, 800);
    }, 500);
  });
}


/* ==============================================
   PHASE 3 – LIVE PREVIEW ENGINE
============================================== */

/**
 * Attach input listeners to all fields inside a newly created entry card.
 * Called after every addEducation / addExperience / etc.
 */
function attachLiveListeners(container) {
  container.querySelectorAll('input, textarea, select').forEach(el => {
    el.addEventListener('input', updateLivePreview);
    el.addEventListener('change', updateLivePreview);
  });
}

/**
 * Boot: attach listeners to static personal / objective fields,
 * then set up MutationObserver for dynamic lists, and do first render.
 */
function initLivePreview() {
  // Static fields
  const staticIds = ['firstName','lastName','jobTitle','email','phone','location','linkedin','portfolio','objective'];
  staticIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', updateLivePreview);
  });

  // Watch dynamic lists for added / removed entry cards
  const dynamicLists = ['educationList','experienceList','projectList','certList','languageList'];
  const mo = new MutationObserver(() => updateLivePreview());
  dynamicLists.forEach(listId => {
    const el = document.getElementById(listId);
    if (el) mo.observe(el, { childList: true, subtree: true, characterData: true });
  });

  updateLivePreview();
}

/** Debounce helper – prevents excessive repaints while typing */
let _lpTimer = null;
function updateLivePreview() {
  clearTimeout(_lpTimer);
  _lpTimer = setTimeout(_doLiveUpdate, 80);
}

/** Core live-update – delegates to the active template renderer (Phase 5) */
function _doLiveUpdate() {
  if (typeof renderActiveTemplate === 'function') {
    renderActiveTemplate(); // templates.js owns the full render
  }
}

/**
 * Generic renderer for dynamic entry lists.
 * Reads first two inputs as title/subtitle, rest as body text.
 */
function renderLiveList(sourceId, targetId, sectionId, type) {
  const cards   = document.querySelectorAll(`#${sourceId} .entry-card`);
  const section = document.getElementById(sectionId);
  const target  = document.getElementById(targetId);
  let html = '';

  cards.forEach(card => {
    const inputs    = [...card.querySelectorAll('input, textarea, select')];
    const title     = inputs[0]?.value.trim();
    const subtitle  = inputs[1]?.value.trim();
    const dateStart = inputs[2]?.value.trim();
    const dateEnd   = inputs[3]?.value.trim();
    const extra     = inputs.slice(4).map(i => i.value.trim()).filter(Boolean).join(' — ');

    if (!title && !subtitle) return;

    const dateRange = [dateStart, dateEnd].filter(Boolean).join(' – ');

    if (type === 'lang') {
      // Language: show name + proficiency badge
      const level = inputs[1]?.value || '';
      html += `
        <div class="lp-entry">
          <div class="lp-entry-row">
            <span class="rp-entry-title">${title || '—'}</span>
            ${level ? `<span class="lp-lang-badge">${level}</span>` : ''}
          </div>
        </div>`;
    } else {
      html += `
        <div class="lp-entry">
          <div class="lp-entry-row">
            <span class="rp-entry-title">${title || '—'}</span>
            ${dateRange ? `<span class="lp-date">${dateRange}</span>` : ''}
          </div>
          ${subtitle ? `<div class="rp-entry-sub">${subtitle}</div>` : ''}
          ${extra    ? `<div class="rp-entry-desc">${extra}</div>` : ''}
        </div>`;
    }
  });

  target.innerHTML  = html;
  section.style.display = html ? '' : 'none';
}
