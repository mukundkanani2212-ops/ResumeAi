/* =============================================
   ResumeAI – app.js
   All interactive behaviour for the landing page
============================================= */

// ── 1. NAVBAR: shrink on scroll ──────────────
const navbar = document.getElementById('mainNavbar');

window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});


// ── 2. BACK-TO-TOP BUTTON ────────────────────
const backToTopBtn = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
  if (window.scrollY > 400) {
    backToTopBtn.classList.add('visible');
  } else {
    backToTopBtn.classList.remove('visible');
  }
});

backToTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});


// ── 3. ANIMATED HERO WORD SWAP ───────────────
// Cycles through adjectives in the hero headline
const words = ['Stunning', 'Winning', 'Perfect', 'Powerful', 'Brilliant'];
let wordIndex = 0;
const animatedWord = document.getElementById('animatedWord');

setInterval(() => {
  // Fade out
  animatedWord.style.opacity = '0';
  animatedWord.style.transform = 'translateY(-10px)';

  setTimeout(() => {
    wordIndex = (wordIndex + 1) % words.length;
    animatedWord.textContent = words[wordIndex];
    // Fade in
    animatedWord.style.opacity = '1';
    animatedWord.style.transform = 'translateY(0)';
  }, 300);
}, 2500);

// Apply transition style once
animatedWord.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
animatedWord.style.display = 'inline-block';


// ── 4. ANIMATED COUNTERS ─────────────────────
// Counts up numbers when they scroll into view
function animateCounter(el) {
  const target = parseInt(el.getAttribute('data-count'), 10);
  const duration = 1800; // ms
  const step = Math.ceil(target / (duration / 16));
  let current = 0;

  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    // Format large numbers with commas
    el.textContent = current.toLocaleString();
  }, 16);
}

// Trigger counters via IntersectionObserver
const counterEls = document.querySelectorAll('[data-count]');
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !entry.target.dataset.counted) {
      entry.target.dataset.counted = 'true';
      animateCounter(entry.target);
    }
  });
}, { threshold: 0.5 });

counterEls.forEach(el => counterObserver.observe(el));


// ── 5. SCROLL-REVEAL ANIMATIONS ──────────────
// Adds `.reveal` class to sections; animates them in on scroll
const revealTargets = document.querySelectorAll(
  '.feature-card, .template-card, .testimonial-card, .section-header, .cta-banner, .stat-row'
);

revealTargets.forEach(el => el.classList.add('reveal'));

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      // Stagger the animation slightly for each card
      setTimeout(() => entry.target.classList.add('visible'), i * 60);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

revealTargets.forEach(el => revealObserver.observe(el));


// ── 6. TEMPLATE FILTER TABS ──────────────────
const filterBtns = document.querySelectorAll('.filter-btn');
const templateItems = document.querySelectorAll('.template-item');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    // Update active state
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.getAttribute('data-filter');

    templateItems.forEach(item => {
      const match = filter === 'all' || item.getAttribute('data-category') === filter;
      item.classList.toggle('hidden', !match);
    });
  });
});


// ── 7. SMOOTH SCROLL for nav links ───────────
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });

      // Close mobile navbar if open
      const navMenu = document.getElementById('navMenu');
      if (navMenu.classList.contains('show')) {
        const bsCollapse = bootstrap.Collapse.getInstance(navMenu);
        if (bsCollapse) bsCollapse.hide();
      }
    }
  });
});


// ── 8. CTA BUTTON RIPPLE EFFECT ──────────────
function addRipple(e) {
  const btn = e.currentTarget;
  const circle = document.createElement('span');
  const diameter = Math.max(btn.clientWidth, btn.clientHeight);
  const radius = diameter / 2;

  const rect = btn.getBoundingClientRect();
  circle.style.cssText = `
    width: ${diameter}px; height: ${diameter}px;
    left: ${e.clientX - rect.left - radius}px;
    top: ${e.clientY - rect.top - radius}px;
    position: absolute; border-radius: 50%;
    background: rgba(255,255,255,0.25);
    transform: scale(0); animation: ripple 0.6s linear;
    pointer-events: none;
  `;

  // Inject keyframe if not already present
  if (!document.getElementById('ripple-style')) {
    const style = document.createElement('style');
    style.id = 'ripple-style';
    style.textContent = '@keyframes ripple { to { transform: scale(4); opacity: 0; } }';
    document.head.appendChild(style);
  }

  btn.style.position = 'relative';
  btn.style.overflow = 'hidden';
  btn.appendChild(circle);
  setTimeout(() => circle.remove(), 700);
}

document.querySelectorAll('.btn-primary-glow, .btn-glass').forEach(btn => {
  btn.addEventListener('click', addRipple);
});


// ── 9. ACTIVE NAV LINK ON SCROLL ─────────────
// Highlights the nav link matching the current visible section
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link-custom');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => {
        link.style.color = '';
        if (link.getAttribute('href') === `#${entry.target.id}`) {
          link.style.color = '#fff';
        }
      });
    }
  });
}, { threshold: 0.4 });

sections.forEach(section => sectionObserver.observe(section));


// ── 10. LINK CTA BUTTONS TO BUILDER ──────────
// Directs "Create Resume", "Get Started", and "Start for Free" to builder.html
(function wireCTAs() {
  const builderUrl = 'builder.html';

  // Hero "Create Resume" button
  const createBtn = document.getElementById('createResumeBtn');
  if (createBtn) createBtn.href = builderUrl;

  // Navbar "Get Started Free"
  const navCTA = document.querySelector('.nav-cta');
  if (navCTA) navCTA.href = builderUrl;

  // CTA section "Start for Free"
  document.querySelectorAll('a.btn-primary-glow').forEach(btn => {
    if (btn.textContent.includes('Start for Free') || btn.textContent.includes('Create Resume')) {
      btn.href = builderUrl;
    }
  });

  // Template "Use Template" buttons
  document.querySelectorAll('.template-overlay a').forEach(btn => {
    btn.href = builderUrl;
  });
})();

