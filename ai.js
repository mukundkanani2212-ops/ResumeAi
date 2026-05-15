/* =============================================
   ai.js – Phase 8: Smart AI Engine (Simulated)
   Role-based suggestions · Resume Scoring
   Improvement Tips · Section Detection
============================================= */

// Knowledge base for role-based suggestions
const AI_DATA = {
  "frontend": {
    skills: ["React", "Vue.js", "TypeScript", "Tailwind CSS", "Redux", "Web Performance", "Unit Testing"],
    objectives: [
      "Detail-oriented Frontend Developer with 3+ years of experience building responsive web applications using React and modern CSS frameworks.",
      "Aspiring Frontend Engineer passionate about creating intuitive user interfaces and optimizing web performance for seamless user experiences."
    ]
  },
  "backend": {
    skills: ["Node.js", "Python", "PostgreSQL", "Docker", "Redis", "Microservices", "API Design", "GraphQL"],
    objectives: [
      "Backend Engineer focused on building scalable server-side architectures and optimizing database performance for high-traffic applications.",
      "Skilled Developer proficient in Node.js and cloud infrastructure, dedicated to creating robust APIs and secure data pipelines."
    ]
  },
  "fullstack": {
    skills: ["Next.js", "Express", "MongoDB", "AWS", "CI/CD", "System Architecture", "Auth0", "Jest"],
    objectives: [
      "Versatile Full Stack Developer with expertise in the MERN stack and cloud deployment, delivering end-to-end solutions for complex business needs.",
      "Proactive Full Stack Engineer with a track record of building production-ready applications from concept to deployment."
    ]
  },
  "data": {
    skills: ["SQL", "Pandas", "Scikit-Learn", "Tableau", "Data Visualization", "Machine Learning", "ETL", "Statistics"],
    objectives: [
      "Analytical Data Scientist with a strong background in statistical modeling and machine learning, turning complex data into actionable insights.",
      "Data Analyst passionate about visual storytelling and building automated dashboards to drive data-informed decision-making."
    ]
  },
  "design": {
    skills: ["Figma", "Adobe XD", "Design Systems", "Prototyping", "User Research", "Visual Design", "Accessibility"],
    objectives: [
      "Creative UI/UX Designer dedicated to crafting accessible, user-centric digital experiences through iterative prototyping and user research.",
      "Product Designer with an eye for detail and a focus on building cohesive design systems that scale across platforms."
    ]
  }
};

document.addEventListener('DOMContentLoaded', () => {
  initAIScoring();
  initAISuggestions();
  initAIUI();
});

/**
 * 1. RESUME SCORE METER
 * Calculates a score (0-100) based on form completion
 */
function calculateResumeScore() {
  const data = typeof collectFormData === 'function' ? collectFormData() : {};
  let score = 0;

  // Weightings
  if (data.firstName && data.lastName) score += 10;
  if (data.email && data.phone) score += 10;
  if (data.objective && data.objective.length > 50) score += 15;
  if (data.skills && data.skills.length >= 5) score += 15;
  if (data.experience && data.experience.length > 0) score += 20;
  if (data.education && data.education.length > 0) score += 15;
  if (data.projects && data.projects.length > 0) score += 10;
  if (data.certifications && data.certifications.length > 0) score += 5;

  return Math.min(score, 100);
}

function updateScoreMeter() {
  const score = calculateResumeScore();
  const meter = document.getElementById('aiScoreFill');
  const text = document.getElementById('aiScoreText');
  
  if (meter && text) {
    meter.style.width = `${score}%`;
    text.textContent = score;
    
    // Change color based on score
    if (score < 40) meter.style.background = 'linear-gradient(90deg, #ef4444, #f59e0b)';
    else if (score < 80) meter.style.background = 'linear-gradient(90deg, #f59e0b, #6366f1)';
    else meter.style.background = 'linear-gradient(90deg, #6366f1, #22c55e)';
  }

  updateImprovementTips(score);
}

/**
 * 2. MISSING SECTION DETECTION & TIPS
 */
function updateImprovementTips(score) {
  const tipsList = document.getElementById('aiTipsList');
  if (!tipsList) return;

  const data = typeof collectFormData === 'function' ? collectFormData() : {};
  const tips = [];

  if (!data.objective) tips.push('Add a <b>Career Objective</b> to introduce yourself.');
  else if (data.objective.length < 50) tips.push('Your objective is a bit short. Try adding more detail.');

  if (!data.skills || data.skills.length < 5) tips.push('List at least <b>5 skills</b> to stand out to recruiters.');
  if (!data.experience || data.experience.length === 0) tips.push('Add your <b>Work Experience</b> to show your impact.');
  if (!data.projects || data.projects.length === 0) tips.push('Showcase a <b>Project</b> to demonstrate your practical skills.');

  if (score >= 90) tips.unshift('<span class="text-success">✨ Your resume looks great! Ready to download.</span>');

  tipsList.innerHTML = tips.slice(0, 3).map(t => `<li>${t}</li>`).join('');
}

/**
 * 3. ROLE-BASED SUGGESTIONS
 */
function initAISuggestions() {
  const jobInput = document.getElementById('jobTitle');
  if (!jobInput) return;

  jobInput.addEventListener('input', () => {
    const title = jobInput.value.toLowerCase();
    let category = null;

    if (title.includes('front') || title.includes('react') || title.includes('web')) category = 'frontend';
    else if (title.includes('back') || title.includes('node') || title.includes('devops')) category = 'backend';
    else if (title.includes('full') || title.includes('stack')) category = 'fullstack';
    else if (title.includes('data') || title.includes('analyst') || title.includes('science')) category = 'data';
    else if (title.includes('design') || title.includes('ui') || title.includes('ux')) category = 'design';

    if (category) {
      showAISuggestionPanel(category);
    }
  });
}

function showAISuggestionPanel(category) {
  const panel = document.getElementById('aiSuggestionPanel');
  const skillList = document.getElementById('aiSuggestedSkills');
  if (!panel || !skillList) return;

  const suggestions = AI_DATA[category];
  panel.classList.add('visible');

  // Render skill chips
  skillList.innerHTML = suggestions.skills.map(skill => `
    <button class="ai-suggestion-chip" onclick="addAISkill('${skill}')">
      <i class="fa-solid fa-plus me-1"></i>${skill}
    </button>
  `).join('');

  // Update objective suggestions
  const objBtn = document.getElementById('aiSuggestObjBtn');
  if (objBtn) {
    objBtn.onclick = () => {
      const ta = document.getElementById('objective');
      if (ta) {
        const current = ta.value;
        const suggestion = suggestions.objectives[Math.floor(Math.random() * suggestions.objectives.length)];
        ta.value = suggestion;
        ta.dispatchEvent(new Event('input')); // Trigger preview
        showToast('✨ AI Objective added!');
      }
    };
  }
}

function addAISkill(skill) {
  if (typeof addSkill === 'function') {
    // Check if skill already exists
    const existing = Array.from(document.querySelectorAll('#skillsList .badge')).map(b => b.textContent.trim().replace('×', ''));
    if (!existing.includes(skill)) {
      addSkill(skill);
      showToast(`✨ Added ${skill}`);
    }
  }
}

/**
 * 4. UI INITIALIZATION
 */
function initAIScoring() {
  // Periodically update score
  setInterval(updateScoreMeter, 2000);
}

function initAIUI() {
  // Inject AI panel into the DOM if it doesn't exist
  if (!document.getElementById('aiInsightsPanel')) {
    const main = document.querySelector('.builder-main');
    const aiPanel = document.createElement('div');
    aiPanel.id = 'aiInsightsPanel';
    aiPanel.className = 'ai-insights-card';
    aiPanel.innerHTML = `
      <div class="ai-card-header">
        <div class="ai-glow-icon"><i class="fa-solid fa-bolt"></i></div>
        <div>
          <h5 class="m-0">AI Insights</h5>
          <small class="text-muted">Real-time improvements</small>
        </div>
      </div>
      <div class="ai-card-body">
        <div class="score-meter-wrap">
          <div class="d-flex justify-content-between mb-1">
            <span class="small fw-bold">Resume Strength</span>
            <span class="small fw-bold text-primary"><span id="aiScoreText">0</span>/100</span>
          </div>
          <div class="score-bar-bg">
            <div id="aiScoreFill" class="score-bar-fill" style="width: 0%"></div>
          </div>
        </div>
        <div class="ai-tips-section mt-3">
          <p class="small fw-bold mb-2">Improvement Tips:</p>
          <ul id="aiTipsList" class="ai-tips-list"></ul>
        </div>
      </div>
    `;
    
    // Inject suggestion panel at the bottom of the sidebar or main
    const suggestionPanel = document.createElement('div');
    suggestionPanel.id = 'aiSuggestionPanel';
    suggestionPanel.className = 'ai-suggestion-panel';
    suggestionPanel.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="small fw-bold"><i class="fa-solid fa-wand-magic-sparkles me-1"></i> AI Suggestions</span>
        <button class="btn-close btn-close-white" onclick="document.getElementById('aiSuggestionPanel').classList.remove('visible')"></button>
      </div>
      <p class="x-small text-muted mb-2">Recommended for your role:</p>
      <div id="aiSuggestedSkills" class="ai-chips-wrap mb-3"></div>
      <button class="btn btn-ai-sm w-100" id="aiSuggestObjBtn">
        <i class="fa-solid fa-pen-nib me-2"></i>Suggest Objective
      </button>
    `;

    document.body.appendChild(suggestionPanel);
    
    // Find a good place for Insights (Desktop: sidebar, Mobile: main)
    const sidebarInner = document.querySelector('.sidebar-inner');
    const isMobile = window.innerWidth < 1200;
    
    if (sidebarInner && !isMobile) {
      sidebarInner.appendChild(aiPanel);
    } else {
      main.prepend(aiPanel);
    }
  }
}
