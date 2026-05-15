/* =============================================
   enhancements.js – Phase 6: Advanced UI
   Ripple · Typing · Progress Ring · Skeleton
   Section Reveal · Confetti · Mobile Bottom Nav
   Page Transition · Auto-save Pulse · Shortcuts
============================================= */

document.addEventListener('DOMContentLoaded', () => {
  initPageEntrance();        // Fade-in on first load
  initRippleButtons();       // Click ripple on all buttons
  initProgressRing();        // Circular SVG ring in topbar
  initSectionReveal();       // Scroll-triggered fade-in for form cards
  initTypingPlaceholders();  // Animated typing in key inputs
  initSkeletonOnSwitch();    // Shimmer while template re-renders
  initMobileBottomNav();     // Bottom nav bar for mobile
  initSavePulse();           // Pulsing dot when auto-saving
  initKeyboardShortcuts();   // Ctrl+S = save, Ctrl+P = preview
  initCompletionCelebration(); // Confetti at 100%
  initSectionCardHover();    // 3D tilt on section cards (desktop)
});


/* ==============================================
   1. PAGE ENTRANCE – fade body in on load
============================================== */
function initPageEntrance() {
  const main = document.querySelector('.builder-body');
  if (!main) return;
  main.style.opacity = '0';
  main.style.transition = 'opacity 0.6s ease-out';
  requestAnimationFrame(() => {
    setTimeout(() => {
      main.style.opacity = '1';
    }, 80);
  });
}


/* ==============================================
   2. BUTTON RIPPLE EFFECT
   Adds a spreading circle on click.
============================================== */
function initRippleButtons() {
  // Inject keyframe once
  if (!document.getElementById('ripple-kf')) {
    const s = document.createElement('style');
    s.id = 'ripple-kf';
    s.textContent = `
      @keyframes _ripple { to { transform: scale(4); opacity: 0; } }
      .ripple-host { position: relative; overflow: hidden; }
      ._ripple-circle {
        position: absolute; border-radius: 50%; pointer-events: none;
        background: rgba(255,255,255,0.28);
        transform: scale(0); animation: _ripple 0.55s linear;
      }`;
    document.head.appendChild(s);
  }

  // Apply to every button (and re-apply when new ones are added)
  function applyRipple(btn) {
    if (btn._rippleReady) return;
    btn._rippleReady = true;
    btn.classList.add('ripple-host');
    btn.addEventListener('click', function (e) {
      const rect = btn.getBoundingClientRect();
      const d    = Math.max(btn.clientWidth, btn.clientHeight);
      const c    = document.createElement('span');
      c.className = '_ripple-circle';
      c.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - rect.left - d/2}px;top:${e.clientY - rect.top - d/2}px;`;
      btn.appendChild(c);
      c.addEventListener('animationend', () => c.remove());
    });
  }

  document.querySelectorAll('button, .btn').forEach(applyRipple);

  // Watch for dynamically added buttons (entry cards)
  new MutationObserver(muts => {
    muts.forEach(m => m.addedNodes.forEach(n => {
      if (n.nodeType === 1) {
        if (n.matches?.('button,.btn')) applyRipple(n);
        n.querySelectorAll?.('button,.btn').forEach(applyRipple);
      }
    }));
  }).observe(document.body, { childList: true, subtree: true });
}


/* ==============================================
   3. CIRCULAR PROGRESS RING
   SVG ring next to progress bar in topbar.
============================================== */
function initProgressRing() {
  const wrap = document.querySelector('.builder-topbar .d-none.d-md-flex');
  if (!wrap) return;

  const R = 14, C = 2 * Math.PI * R;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '36');
  svg.setAttribute('height', '36');
  svg.setAttribute('viewBox', '0 0 36 36');
  svg.id = 'progressRing';
  svg.style.cssText = 'flex-shrink:0;margin-right:4px;';
  svg.innerHTML = `
    <circle cx="18" cy="18" r="${R}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="3"/>
    <circle id="progressArc" cx="18" cy="18" r="${R}" fill="none"
      stroke="url(#ringGrad)" stroke-width="3"
      stroke-dasharray="${C}" stroke-dashoffset="${C}"
      stroke-linecap="round"
      transform="rotate(-90 18 18)"
      style="transition:stroke-dashoffset 0.6s ease;"/>
    <defs>
      <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#6366f1"/>
        <stop offset="100%" stop-color="#06b6d4"/>
      </linearGradient>
    </defs>`;
  wrap.prepend(svg);

  // Sync ring with progress bar value
  const arc = document.getElementById('progressArc');
  const bar = document.getElementById('progressBar');
  if (!arc || !bar) return;

  const syncRing = () => {
    const pct = parseFloat(bar.style.width) || 0;
    arc.style.strokeDashoffset = C - (C * pct / 100);
    // Glow at 100%
    if (pct >= 100) svg.style.filter = 'drop-shadow(0 0 6px rgba(99,102,241,0.8))';
    else svg.style.filter = '';
  };

  // Poll progress bar changes (lightweight)
  setInterval(syncRing, 300);
}


/* ==============================================
   4. SECTION CARD SCROLL REVEAL
   Form sections slide up and fade in on scroll.
============================================== */
function initSectionReveal() {
  const cards = document.querySelectorAll('.section-card');
  cards.forEach(card => {
    card.style.opacity   = '0';
    card.style.transform = 'translateY(24px)';
    card.style.transition= 'opacity 0.45s ease, transform 0.45s ease';
  });

  const io = new IntersectionObserver(entries => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.style.opacity   = '1';
          entry.target.style.transform = 'translateY(0)';
        }, i * 60);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  cards.forEach(c => io.observe(c));
}


/* ==============================================
   5. TYPING PLACEHOLDER ANIMATION
   Cycles placeholder text in the objective textarea.
============================================== */
function initTypingPlaceholders() {
  const ta = document.getElementById('objective');
  if (!ta || ta.value) return; // Don't animate if user has content

  const phrases = [
    'Passionate software engineer with 4+ years building scalable apps...',
    'Creative designer with a strong eye for UI/UX and user experience...',
    'Data-driven analyst skilled in Python, SQL, and machine learning...',
    'Marketing strategist who grew organic traffic by 200% in 12 months...',
  ];

  let pi = 0, ci = 0, deleting = false;
  const speed = { type: 45, delete: 22, pause: 2000 };

  function tick() {
    const current = phrases[pi];
    if (!deleting) {
      ta.placeholder = current.substring(0, ++ci);
      if (ci === current.length) { deleting = true; setTimeout(tick, speed.pause); return; }
    } else {
      ta.placeholder = current.substring(0, --ci);
      if (ci === 0) {
        deleting = false;
        pi = (pi + 1) % phrases.length;
      }
    }
    setTimeout(tick, deleting ? speed.delete : speed.type);
  }

  // Start after a short delay
  setTimeout(tick, 1200);

  // Stop once user starts typing
  ta.addEventListener('focus', () => { ta.placeholder = ''; }, { once: true });
}


/* ==============================================
   6. SKELETON SHIMMER ON TEMPLATE SWITCH
   Briefly shows shimmer before template renders.
============================================== */
function initSkeletonOnSwitch() {
  const paper = document.getElementById('resumePaper');
  if (!paper) return;

  // Inject shimmer CSS once
  if (!document.getElementById('skeleton-css')) {
    const s = document.createElement('style');
    s.id = 'skeleton-css';
    s.textContent = `
      .skeleton-shimmer {
        background: linear-gradient(90deg,
          rgba(255,255,255,0.04) 25%,
          rgba(255,255,255,0.10) 50%,
          rgba(255,255,255,0.04) 75%);
        background-size: 200% 100%;
        animation: shimmer 1.2s ease infinite;
        border-radius: 6px;
      }
      @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
      .skeleton-block { height: 14px; margin: 8px 0; border-radius: 4px; }
      .skeleton-block.h-sm { height: 10px; }
      .skeleton-block.h-lg { height: 22px; width: 60%; }`;
    document.head.appendChild(s);
  }

  // Patch switchTemplate to show skeleton first
  const originalSwitch = window.switchTemplate;
  if (!originalSwitch) return;

  window.switchTemplate = function(name) {
    paper.innerHTML = `
      <div style="padding:20px;">
        <div class="skeleton-block h-lg skeleton-shimmer"></div>
        <div class="skeleton-block skeleton-shimmer" style="width:40%;"></div>
        <div class="skeleton-block h-sm skeleton-shimmer" style="width:80%;"></div>
        <div style="margin-top:16px;">
          <div class="skeleton-block skeleton-shimmer"></div>
          <div class="skeleton-block h-sm skeleton-shimmer" style="width:90%;"></div>
          <div class="skeleton-block h-sm skeleton-shimmer" style="width:70%;"></div>
        </div>
        <div style="margin-top:16px;">
          <div class="skeleton-block skeleton-shimmer" style="width:50%;"></div>
          <div class="skeleton-block h-sm skeleton-shimmer"></div>
          <div class="skeleton-block h-sm skeleton-shimmer" style="width:85%;"></div>
        </div>
      </div>`;
    // Render real template after shimmer
    setTimeout(() => originalSwitch(name), 320);
  };
}


/* ==============================================
   7. MOBILE BOTTOM NAVIGATION
   8-icon nav bar at bottom on small screens.
============================================== */
function initMobileBottomNav() {
  const nav = document.createElement('nav');
  nav.id = 'mobileBottomNav';
  nav.className = 'mobile-bottom-nav';
  nav.innerHTML = `
    <button class="mbn-item active" data-target="personal"  title="Personal"><i class="fa-solid fa-user"></i><span>Info</span></button>
    <button class="mbn-item" data-target="objective"  title="Objective"><i class="fa-solid fa-bullseye"></i><span>Goal</span></button>
    <button class="mbn-item" data-target="education"  title="Education"><i class="fa-solid fa-graduation-cap"></i><span>Edu</span></button>
    <button class="mbn-item" data-target="skills"     title="Skills"><i class="fa-solid fa-code"></i><span>Skills</span></button>
    <button class="mbn-item" data-target="experience" title="Experience"><i class="fa-solid fa-briefcase"></i><span>Work</span></button>
    <button class="mbn-item" data-target="projects"   title="Projects"><i class="fa-solid fa-diagram-project"></i><span>Projects</span></button>
    <button class="mbn-item" data-target="certifications" title="Certs"><i class="fa-solid fa-certificate"></i><span>Certs</span></button>
    <button class="mbn-item" data-target="languages"  title="Languages"><i class="fa-solid fa-language"></i><span>Lang</span></button>`;
  document.body.appendChild(nav);

  nav.querySelectorAll('.mbn-item').forEach(btn => {
    btn.addEventListener('click', () => {
      nav.querySelectorAll('.mbn-item').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const section = document.getElementById('section-' + btn.dataset.target);
      if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // Sync active state on scroll
  const sections = document.querySelectorAll('.form-section');
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const id = e.target.id.replace('section-', '');
        nav.querySelectorAll('.mbn-item').forEach(b => b.classList.toggle('active', b.dataset.target === id));
      }
    });
  }, { threshold: 0.5 });
  sections.forEach(s => io.observe(s));
}


/* ==============================================
   8. AUTO-SAVE PULSE DOT
   A pulsing green dot appears briefly when auto-saving.
============================================== */
function initSavePulse() {
  const pulse = document.createElement('span');
  pulse.id = 'savePulseDot';
  pulse.title = 'Auto-saving…';
  document.body.appendChild(pulse);

  // Override autoSave to show the dot
  const originalAutoSave = window.autoSave;
  if (!originalAutoSave) return;

  window.autoSave = function () {
    pulse.classList.add('active');
    originalAutoSave();
    setTimeout(() => pulse.classList.remove('active'), 1800);
  };
}


/* ==============================================
   9. KEYBOARD SHORTCUTS
   Ctrl+S → save current section  Ctrl+P → preview
============================================== */
function initKeyboardShortcuts() {
  document.addEventListener('keydown', e => {
    if (!(e.ctrlKey || e.metaKey)) return;

    if (e.key === 's') {
      e.preventDefault();
      // Find which section is currently in view
      const active = document.querySelector('.nav-item-s.active');
      if (active) {
        const key = active.dataset.target;
        const formId = key === 'personal' ? 'personalForm' : key === 'objective' ? 'objectiveForm' : null;
        if (typeof saveSection === 'function') saveSection(key, formId);
      }
      if (typeof showToast === 'function') showToast('💾 Saved with Ctrl+S');
    }

    if (e.key === 'p') {
      e.preventDefault();
      document.getElementById('previewBtn')?.click();
    }

    if (e.key === '/') {
      e.preventDefault();
      // Focus first visible input
      const firstInput = document.querySelector('.builder-main input:not([type=file])');
      if (firstInput) firstInput.focus();
    }
  });

  // Show shortcut hint tooltip once
  if (!localStorage.getItem('resumeai_shortcuts_shown')) {
    setTimeout(() => {
      if (typeof showToast === 'function') {
        showToast('💡 Tip: Ctrl+S to save · Ctrl+P to preview');
        localStorage.setItem('resumeai_shortcuts_shown', '1');
      }
    }, 3000);
  }
}


/* ==============================================
   10. COMPLETION CELEBRATION (Confetti)
   Fires confetti burst when progress hits 100%.
============================================== */
function initCompletionCelebration() {
  let celebrated = false;

  // Patch updateProgress to detect 100%
  const originalUpdate = window.updateProgress;
  if (!originalUpdate) return;

  window.updateProgress = function () {
    originalUpdate();
    const pct = parseFloat(document.getElementById('progressBar')?.style.width || 0);
    if (pct >= 100 && !celebrated) {
      celebrated = true;
      fireConfetti();
      if (typeof showToast === 'function') showToast('🎉 Resume 100% complete! You\'re ready!');
    }
    if (pct < 100) celebrated = false;
  };
}

function fireConfetti() {
  const colors = ['#6366f1','#8b5cf6','#06b6d4','#f59e0b','#ec4899','#22c55e'];
  const canvas  = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;inset:0;z-index:9999;pointer-events:none;';
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  const particles = Array.from({ length: 120 }, () => ({
    x  : Math.random() * canvas.width,
    y  : -10 - Math.random() * 100,
    r  : 4 + Math.random() * 6,
    d  : 2 + Math.random() * 3,
    c  : colors[Math.floor(Math.random() * colors.length)],
    tilt: Math.random() * 10 - 5,
    spin: Math.random() * 0.3 - 0.15,
  }));

  let frame = 0;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.c;
      ctx.globalAlpha = Math.max(0, 1 - frame / 120);
      ctx.fill();
      p.y     += p.d;
      p.x     += Math.sin(frame * 0.02 + p.tilt) * 1.5;
      p.tilt  += p.spin;
    });
    frame++;
    if (frame < 130) requestAnimationFrame(draw);
    else canvas.remove();
  }
  draw();
}


/* ==============================================
   11. SECTION CARD 3D HOVER TILT (desktop only)
============================================== */
function initSectionCardHover() {
  if (window.innerWidth < 1024) return;

  document.querySelectorAll('.section-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width  - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transform = `perspective(800px) rotateY(${x * 3}deg) rotateX(${-y * 3}deg) translateZ(4px)`;
      card.style.transition = 'transform 0.1s ease';
      card.style.boxShadow  = `${-x * 10}px ${y * 10}px 30px rgba(99,102,241,0.12)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.boxShadow = '';
      card.style.transition = 'transform 0.4s ease, box-shadow 0.4s ease';
    });
  });
}
