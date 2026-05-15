/* =============================================
   templates.js – Phase 5: Resume Templates
   3 Templates: Modern | Minimal | Corporate
   Plugs into the live preview system (builder.js)
============================================= */

// ── Active template state ───────────────────
let activeTemplate = 'modern'; // default

// ── Template names + metadata ───────────────
const TEMPLATE_META = {
  modern    : { label: 'Modern',    icon: 'fa-wand-magic-sparkles', accent: '#6366f1' },
  minimal   : { label: 'Minimal',   icon: 'fa-feather',             accent: '#374151' },
  corporate : { label: 'Corporate', icon: 'fa-briefcase',           accent: '#1e3a5f' },
};


/* ==============================================
   DATA COLLECTOR
   Reads all form values into one plain object.
   Called by every template renderer.
============================================== */
function getResumeData() {
  const g = id => (document.getElementById(id)?.value || '').trim();
  const avatarEl = document.getElementById('avatarPreview');
  const avatarSrc = (!avatarEl?.classList.contains('d-none') && avatarEl?.src) ? avatarEl.src : null;

  // Helper: read all entry cards in a list
  function collectSection(listId) {
    const cards = document.querySelectorAll(`#${listId} .entry-card`);
    return [...cards].map(card => {
      const inputs = [...card.querySelectorAll('input, textarea, select')];
      return inputs.map(i => i.value.trim());
    }).filter(row => row.some(v => v)); // skip fully empty rows
  }

  return {
    firstName  : g('firstName'),
    lastName   : g('lastName'),
    fullName   : (`${g('firstName')} ${g('lastName')}`).trim() || 'Your Name',
    jobTitle   : g('jobTitle')   || 'Job Title',
    email      : g('email'),
    phone      : g('phone'),
    location   : g('location'),
    linkedin   : g('linkedin'),
    portfolio  : g('portfolio'),
    objective  : g('objective'),
    skills     : typeof skills !== 'undefined' ? [...skills] : [],
    avatarSrc,
    education      : collectSection('educationList'),
    experience     : collectSection('experienceList'),
    projects       : collectSection('projectList'),
    certifications : collectSection('certList'),
    languages      : collectSection('languageList'),
  };
}


/* ==============================================
   SHARED HELPERS – HTML snippets used by all templates
============================================== */

// Render a section header
function tplSectionHead(title, color = '#6366f1') {
  return `<div style="font-size:0.6rem;font-weight:800;text-transform:uppercase;letter-spacing:2px;color:${color};border-bottom:1.5px solid ${color}22;padding-bottom:4px;margin-bottom:8px;">${title}</div>`;
}

// Render a single entry block (experience, education, etc.)
function tplEntry(inputs, titleColor = '#0f172a', subColor = '#6366f1', descColor = '#475569') {
  const [title, sub, f2, f3, f4, desc] = inputs;
  const dateRange = [f2, f3].filter(Boolean).join(' – ');
  if (!title && !sub) return '';
  return `
    <div style="margin-bottom:10px;">
      <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:4px;">
        <span style="font-size:0.82rem;font-weight:700;color:${titleColor};">${title || '—'}</span>
        ${dateRange ? `<span style="font-size:0.65rem;color:#94a3b8;white-space:nowrap;">${dateRange}</span>` : ''}
      </div>
      ${sub  ? `<div style="font-size:0.72rem;color:${subColor};margin-top:1px;">${sub}</div>` : ''}
      ${f4   ? `<div style="font-size:0.7rem;color:#6b7280;margin-top:1px;">${f4}</div>` : ''}
      ${desc ? `<div style="font-size:0.72rem;color:${descColor};margin-top:3px;line-height:1.55;">${desc}</div>` : ''}
    </div>`;
}

// Render language row
function tplLangRow(inputs, badgeBg = '#ede9fe', badgeColor = '#5b21b6') {
  const [lang, level] = inputs;
  if (!lang) return '';
  return `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
    <span style="font-size:0.78rem;font-weight:600;">${lang}</span>
    ${level ? `<span style="font-size:0.62rem;font-weight:700;background:${badgeBg};color:${badgeColor};border-radius:20px;padding:2px 8px;">${level}</span>` : ''}
  </div>`;
}

// Contact chip helper
function tplContact(icon, value, color = '#6366f1') {
  if (!value) return '';
  return `<span style="display:inline-flex;align-items:center;gap:4px;font-size:0.67rem;color:#64748b;background:#f1f5f9;border-radius:4px;padding:2px 7px;margin:2px;">
    <i class="fa-solid ${icon}" style="color:${color};font-size:0.58rem;"></i>${value}
  </span>`;
}


/* ==============================================
   TEMPLATE 1 – MODERN
   Purple gradient accent · skill chips · icon contact row
============================================== */
function renderModern(d) {
  const accent = '#6366f1';
  const avatarHtml = d.avatarSrc
    ? `<img src="${d.avatarSrc}" style="width:68px;height:68px;border-radius:50%;object-fit:cover;border:2.5px solid ${accent};flex-shrink:0;" alt="Profile"/>`
    : '';

  const contactRow = [
    tplContact('fa-envelope',      d.email,     accent),
    tplContact('fa-phone',         d.phone,     accent),
    tplContact('fa-location-dot',  d.location,  accent),
    tplContact('fa-globe',         d.portfolio, accent),
  ].join('');

  const skillsHtml = d.skills.length
    ? d.skills.map(s => `<span style="background:#ede9fe;color:#5b21b6;border-radius:20px;padding:3px 10px;font-size:0.67rem;font-weight:600;margin:2px;">${s}</span>`).join('')
    : '';

  const expHtml  = d.experience.map(r => tplEntry(r, '#0f172a', accent)).join('');
  const eduHtml  = d.education.map(r  => tplEntry(r, '#0f172a', accent)).join('');
  const projHtml = d.projects.map(r   => tplEntry(r, '#0f172a', accent)).join('');
  const certHtml = d.certifications.map(r => tplEntry(r, '#0f172a', accent)).join('');
  const langHtml = d.languages.map(r  => tplLangRow(r)).join('');

  return `
  <div style="font-family:'Inter',sans-serif;color:#1e293b;line-height:1.5;">

    <!-- Header -->
    <div style="display:flex;align-items:center;gap:14px;padding-bottom:14px;border-bottom:3px solid ${accent};margin-bottom:16px;">
      ${avatarHtml}
      <div style="flex:1;">
        <div style="font-size:1.6rem;font-weight:800;color:#0f172a;line-height:1.1;">${d.fullName}</div>
        <div style="font-size:0.9rem;font-weight:600;color:${accent};margin-top:3px;">${d.jobTitle}</div>
        <div style="display:flex;flex-wrap:wrap;margin-top:6px;">${contactRow}</div>
      </div>
    </div>

    ${d.objective ? `
    <div style="margin-bottom:14px;">
      ${tplSectionHead('Profile Summary', accent)}
      <p style="font-size:0.78rem;color:#334155;line-height:1.65;margin:0;">${d.objective}</p>
    </div>` : ''}

    ${skillsHtml ? `
    <div style="margin-bottom:14px;">
      ${tplSectionHead('Skills', accent)}
      <div style="display:flex;flex-wrap:wrap;gap:3px;">${skillsHtml}</div>
    </div>` : ''}

    ${expHtml ? `
    <div style="margin-bottom:14px;">
      ${tplSectionHead('Work Experience', accent)}
      ${expHtml}
    </div>` : ''}

    ${eduHtml ? `
    <div style="margin-bottom:14px;">
      ${tplSectionHead('Education', accent)}
      ${eduHtml}
    </div>` : ''}

    ${projHtml ? `
    <div style="margin-bottom:14px;">
      ${tplSectionHead('Projects', accent)}
      ${projHtml}
    </div>` : ''}

    ${certHtml ? `
    <div style="margin-bottom:14px;">
      ${tplSectionHead('Certifications', accent)}
      ${certHtml}
    </div>` : ''}

    ${langHtml ? `
    <div style="margin-bottom:14px;">
      ${tplSectionHead('Languages', accent)}
      ${langHtml}
    </div>` : ''}

  </div>`;
}


/* ==============================================
   TEMPLATE 2 – MINIMAL
   Clean white · black typography · thin rules · no color distractions
============================================== */
function renderMinimal(d) {
  const accent = '#111827';
  const sub    = '#6b7280';

  const avatarHtml = d.avatarSrc
    ? `<img src="${d.avatarSrc}" style="width:60px;height:60px;border-radius:4px;object-fit:cover;border:1px solid #e5e7eb;margin-right:14px;" alt="Profile"/>`
    : '';

  const contactItems = [
    d.email     && `<span>${d.email}</span>`,
    d.phone     && `<span>${d.phone}</span>`,
    d.location  && `<span>${d.location}</span>`,
    d.portfolio && `<span>${d.portfolio}</span>`,
  ].filter(Boolean).join('<span style="margin:0 5px;color:#d1d5db;">|</span>');

  const skillsHtml = d.skills.length
    ? d.skills.map(s => `<span style="font-size:0.75rem;color:#374151;">• ${s}</span>`).join('  ')
    : '';

  const sectionHead = title =>
    `<div style="font-size:0.68rem;font-weight:800;text-transform:uppercase;letter-spacing:2.5px;color:#374151;
      border-bottom:1px solid #d1d5db;padding-bottom:3px;margin:14px 0 8px;">${title}</div>`;

  const entry = ([title, sub2, f2, f3, f4, desc]) => {
    if (!title && !sub2) return '';
    const dateRange = [f2, f3].filter(Boolean).join(' – ');
    return `<div style="margin-bottom:9px;">
      <div style="display:flex;justify-content:space-between;">
        <span style="font-size:0.82rem;font-weight:700;color:#111827;">${title || '—'}</span>
        ${dateRange ? `<span style="font-size:0.68rem;color:#9ca3af;">${dateRange}</span>` : ''}
      </div>
      ${sub2 ? `<div style="font-size:0.73rem;color:#4b5563;font-style:italic;">${sub2}</div>` : ''}
      ${f4   ? `<div style="font-size:0.7rem;color:#6b7280;">${f4}</div>` : ''}
      ${desc ? `<div style="font-size:0.72rem;color:#374151;margin-top:3px;line-height:1.55;">${desc}</div>` : ''}
    </div>`;
  };

  return `
  <div style="font-family:'Inter',sans-serif;color:#111827;line-height:1.5;">

    <!-- Header -->
    <div style="display:flex;align-items:center;margin-bottom:10px;">
      ${avatarHtml}
      <div style="flex:1;">
        <div style="font-size:1.65rem;font-weight:800;letter-spacing:-0.5px;color:#111827;">${d.fullName}</div>
        <div style="font-size:0.85rem;color:#6b7280;font-weight:400;margin-top:1px;">${d.jobTitle}</div>
      </div>
    </div>

    ${contactItems ? `
    <div style="font-size:0.68rem;color:#6b7280;margin-bottom:12px;">${contactItems}</div>` : ''}

    <div style="border-top:2px solid #111827;margin-bottom:12px;"></div>

    ${d.objective ? `
    <div style="margin-bottom:12px;">
      <p style="font-size:0.78rem;color:#374151;line-height:1.7;margin:0;font-style:italic;">"${d.objective}"</p>
    </div>` : ''}

    ${skillsHtml ? `
    ${sectionHead('Core Skills')}
    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:4px;">${skillsHtml}</div>` : ''}

    ${d.experience.length ? `${sectionHead('Experience')}${d.experience.map(entry).join('')}` : ''}
    ${d.education.length  ? `${sectionHead('Education')}${d.education.map(entry).join('')}`  : ''}
    ${d.projects.length   ? `${sectionHead('Projects')}${d.projects.map(entry).join('')}`   : ''}
    ${d.certifications.length ? `${sectionHead('Certifications')}${d.certifications.map(entry).join('')}` : ''}

    ${d.languages.length ? `
    ${sectionHead('Languages')}
    <div style="display:flex;flex-wrap:wrap;gap:12px;">
      ${d.languages.map(([lang, level]) => lang ? `<span style="font-size:0.75rem;"><strong>${lang}</strong>${level ? ` – ${level}` : ''}</span>` : '').join('')}
    </div>` : ''}

  </div>`;
}


/* ==============================================
   TEMPLATE 3 – CORPORATE
   Two-column · dark navy sidebar · white main · professional
============================================== */
function renderCorporate(d) {
  const navy  = '#1e3a5f';
  const steel = '#2d5282';
  const gold  = '#c9a84c';

  // Sidebar avatar
  const avatarHtml = d.avatarSrc
    ? `<img src="${d.avatarSrc}" style="width:80px;height:80px;border-radius:50%;object-fit:cover;border:2px solid ${gold};margin-bottom:12px;display:block;margin-left:auto;margin-right:auto;" alt="Profile"/>`
    : `<div style="width:80px;height:80px;border-radius:50%;background:rgba(255,255,255,0.1);border:2px solid ${gold};display:flex;align-items:center;justify-content:center;margin:0 auto 12px;color:rgba(255,255,255,0.4);font-size:2rem;"><i class="fa-solid fa-user"></i></div>`;

  // Sidebar section heading
  const sideHead = title =>
    `<div style="font-size:0.58rem;font-weight:800;text-transform:uppercase;letter-spacing:2px;color:${gold};border-bottom:1px solid rgba(201,168,76,0.3);padding-bottom:3px;margin:12px 0 6px;">${title}</div>`;

  // Main section heading
  const mainHead = title =>
    `<div style="font-size:0.6rem;font-weight:800;text-transform:uppercase;letter-spacing:2px;color:${navy};border-bottom:2px solid ${navy}22;padding-bottom:3px;margin:12px 0 7px;">${title}</div>`;

  const contactSide = [
    d.email     && `<div style="font-size:0.67rem;color:rgba(255,255,255,0.8);margin-bottom:4px;word-break:break-all;"><i class="fa-solid fa-envelope" style="width:12px;color:${gold};"></i> ${d.email}</div>`,
    d.phone     && `<div style="font-size:0.67rem;color:rgba(255,255,255,0.8);margin-bottom:4px;"><i class="fa-solid fa-phone" style="width:12px;color:${gold};"></i> ${d.phone}</div>`,
    d.location  && `<div style="font-size:0.67rem;color:rgba(255,255,255,0.8);margin-bottom:4px;"><i class="fa-solid fa-location-dot" style="width:12px;color:${gold};"></i> ${d.location}</div>`,
    d.portfolio && `<div style="font-size:0.67rem;color:rgba(255,255,255,0.8);margin-bottom:4px;word-break:break-all;"><i class="fa-solid fa-globe" style="width:12px;color:${gold};"></i> ${d.portfolio}</div>`,
  ].filter(Boolean).join('');

  const skillsSide = d.skills.length
    ? d.skills.map(s => `<div style="font-size:0.67rem;color:rgba(255,255,255,0.85);margin-bottom:3px;"><span style="color:${gold};margin-right:4px;">▪</span>${s}</div>`).join('')
    : '';

  const langSide = d.languages.map(([lang, level]) => {
    if (!lang) return '';
    return `<div style="margin-bottom:5px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:0.67rem;color:rgba(255,255,255,0.85);">${lang}</span>
        ${level ? `<span style="font-size:0.6rem;color:${gold};">${level}</span>` : ''}
      </div>
    </div>`;
  }).join('');

  const mainEntry = ([title, sub, f2, f3, f4, desc]) => {
    if (!title && !sub) return '';
    const dateRange = [f2, f3].filter(Boolean).join(' – ');
    return `<div style="margin-bottom:10px;">
      <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:4px;">
        <span style="font-size:0.82rem;font-weight:700;color:${navy};">${title || '—'}</span>
        ${dateRange ? `<span style="font-size:0.62rem;color:#94a3b8;background:#f8fafc;padding:1px 6px;border-radius:3px;">${dateRange}</span>` : ''}
      </div>
      ${sub ? `<div style="font-size:0.72rem;color:${steel};font-weight:600;">${sub}</div>` : ''}
      ${f4  ? `<div style="font-size:0.68rem;color:#6b7280;">${f4}</div>` : ''}
      ${desc? `<div style="font-size:0.72rem;color:#374151;margin-top:3px;line-height:1.55;">${desc}</div>` : ''}
    </div>`;
  };

  return `
  <div style="font-family:'Inter',sans-serif;display:flex;min-height:500px;border-radius:6px;overflow:hidden;">

    <!-- LEFT SIDEBAR -->
    <div style="width:38%;background:${navy};padding:18px 14px;flex-shrink:0;box-sizing:border-box;">
      ${avatarHtml}
      <div style="text-align:center;margin-bottom:12px;">
        <div style="font-size:0.95rem;font-weight:800;color:#fff;line-height:1.2;">${d.fullName}</div>
        <div style="font-size:0.72rem;color:${gold};margin-top:3px;font-weight:600;">${d.jobTitle}</div>
      </div>

      ${contactSide ? `${sideHead('Contact')}${contactSide}` : ''}
      ${skillsSide  ? `${sideHead('Skills')}${skillsSide}`   : ''}
      ${langSide    ? `${sideHead('Languages')}${langSide}`  : ''}
    </div>

    <!-- RIGHT MAIN -->
    <div style="flex:1;padding:18px 16px;background:#fff;box-sizing:border-box;overflow:hidden;">

      ${d.objective ? `
      <div style="background:#f0f4ff;border-left:3px solid ${navy};padding:8px 10px;border-radius:0 4px 4px 0;margin-bottom:10px;">
        <p style="font-size:0.76rem;color:#334155;line-height:1.65;margin:0;">${d.objective}</p>
      </div>` : ''}

      ${d.experience.length ? `${mainHead('Work Experience')}${d.experience.map(mainEntry).join('')}` : ''}
      ${d.education.length  ? `${mainHead('Education')}${d.education.map(mainEntry).join('')}`        : ''}
      ${d.projects.length   ? `${mainHead('Projects')}${d.projects.map(mainEntry).join('')}`          : ''}
      ${d.certifications.length ? `${mainHead('Certifications')}${d.certifications.map(mainEntry).join('')}` : ''}

    </div>
  </div>`;
}


/* ==============================================
   RENDERER DISPATCH
   Calls the right template function and injects
   the resulting HTML into #resumePaper.
============================================== */
function renderActiveTemplate() {
  const paper = document.getElementById('resumePaper');
  if (!paper) return;

  const data = getResumeData();
  let html   = '';

  switch (activeTemplate) {
    case 'minimal'   : html = renderMinimal(data);    break;
    case 'corporate' : html = renderCorporate(data);  break;
    default          : html = renderModern(data);
  }

  // Smooth swap with fade
  paper.style.opacity   = '0';
  paper.style.transform = 'translateY(4px)';
  requestAnimationFrame(() => {
    paper.innerHTML       = html;
    paper.style.transition= 'opacity 0.2s ease, transform 0.2s ease';
    paper.style.opacity   = '1';
    paper.style.transform = 'translateY(0)';
  });
}


/* ==============================================
   TEMPLATE SWITCHER
   Changes activeTemplate and re-renders.
   Also persists the choice via autoSave().
============================================== */
function switchTemplate(name) {
  if (!TEMPLATE_META[name]) return;
  activeTemplate = name;

  // Update button active states
  document.querySelectorAll('.tpl-btn').forEach(btn => {
    btn.classList.toggle('tpl-btn-active', btn.dataset.template === name);
  });

  // Re-render
  renderActiveTemplate();

  // Persist choice in LocalStorage
  if (typeof autoSave === 'function') autoSave();
}


/* ==============================================
   INIT TEMPLATES
   Called from builder.js DOMContentLoaded.
   - Builds the template switcher buttons
   - Hooks into updateLivePreview()
   - Restores saved template preference
============================================== */
function initTemplates() {
  const switcher = document.getElementById('templateSwitcher');
  if (!switcher) return;

  // Build switcher buttons
  Object.entries(TEMPLATE_META).forEach(([key, meta]) => {
    const btn = document.createElement('button');
    btn.className      = `tpl-btn ${key === activeTemplate ? 'tpl-btn-active' : ''}`;
    btn.dataset.template = key;
    btn.title          = `${meta.label} Template`;
    btn.innerHTML      = `<i class="fa-solid ${meta.icon} me-1"></i>${meta.label}`;
    btn.addEventListener('click', () => switchTemplate(key));
    switcher.appendChild(btn);
  });

  // Restore saved template from LocalStorage
  try {
    const raw  = localStorage.getItem('resumeai_v4');
    const data = raw ? JSON.parse(raw) : null;
    if (data?.selectedTemplate && TEMPLATE_META[data.selectedTemplate]) {
      activeTemplate = data.selectedTemplate;
      // Update button active states
      document.querySelectorAll('.tpl-btn').forEach(btn => {
        btn.classList.toggle('tpl-btn-active', btn.dataset.template === activeTemplate);
      });
    }
  } catch (e) { /* ignore */ }

  // First render
  renderActiveTemplate();
}
