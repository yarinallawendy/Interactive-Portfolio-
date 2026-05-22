/* ═══════════════════════════════════════════
   PORTFOLIO — script.js
═══════════════════════════════════════════ */

const GITHUB_USERNAME = 'yarinallawendy';
const MAX_REPOS       = 6;

// ── NAVIGATION ──
const navbar    = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navMenu   = document.querySelector('.nav-links');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
  document.getElementById('scrollTop').classList.toggle('visible', window.scrollY > 400);

  document.querySelectorAll('section[id]').forEach(section => {
    const top  = section.offsetTop - 100;
    const id   = section.getAttribute('id');
    const link = document.querySelector(`.nav-link[href="#${id}"]`);
    if (link) link.classList.toggle('active', window.scrollY >= top && window.scrollY < top + section.offsetHeight);
  });
});

document.querySelectorAll('.nav-link').forEach(l => l.addEventListener('click', () => navMenu.classList.remove('open')));
hamburger.addEventListener('click', () => navMenu.classList.toggle('open'));
document.getElementById('scrollTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
document.getElementById('year').textContent = new Date().getFullYear();

// ── PROFILE IMAGE FALLBACK ──
const profileImg = document.getElementById('profileImg');
profileImg.addEventListener('error', () => {
  profileImg.style.display = 'none';
  document.getElementById('avatarFallback').style.display = 'flex';
});

// ── SKILLS TABS ──
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    const target = document.getElementById('tab-' + btn.dataset.tab);
    if (target) { target.classList.add('active'); animateSkillBars(target); }
  });
});

function animateSkillBars(container) {
  container.querySelectorAll('.skill-fill').forEach(bar => {
    bar.style.width = '0';
    requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = bar.dataset.width + '%'; }));
  });
}

// ── INTERSECTION OBSERVER ──
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      if (entry.target.classList.contains('tab-content')) animateSkillBars(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.timeline-item').forEach(el => observer.observe(el));
document.querySelectorAll('.section-inner, .skill-card, .repo-card, .project-card').forEach(el => {
  el.classList.add('reveal');
  observer.observe(el);
});

const activeTab = document.querySelector('.tab-content.active');
if (activeTab) { observer.observe(activeTab); animateSkillBars(activeTab); }

// ── GITHUB API ──
const langColors = {
  JavaScript:'#f1e05a', TypeScript:'#3178c6', Python:'#3572A5',
  HTML:'#e34c26', CSS:'#563d7c', 'C++':'#f34b7d', Java:'#b07219',
  Ruby:'#701516', Go:'#00ADD8', PHP:'#4F5D95', Shell:'#89e051', R:'#198CE7'
};

async function fetchGitHub() {
  try {
    const [uRes, rRes] = await Promise.all([
      fetch(`https://api.github.com/users/${GITHUB_USERNAME}`),
      fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=20`)
    ]);
    if (!uRes.ok || !rRes.ok) throw new Error('GitHub API error');
    const user  = await uRes.json();
    const repos = await rRes.json();

    document.getElementById('ghAvatar').src = user.avatar_url;
    document.getElementById('ghName').textContent = user.name || user.login;
    document.getElementById('ghBio').textContent  = user.bio  || '';
    document.getElementById('ghRepos').innerHTML     = `<i class="fas fa-book"></i> ${user.public_repos} repos`;
    document.getElementById('ghFollowers').innerHTML = `<i class="fas fa-users"></i> ${user.followers} followers`;
    document.getElementById('ghProfileLink').href    = user.html_url;

    const repoGrid = document.getElementById('repoGrid');
    repoGrid.innerHTML = '';

    const filtered = repos.filter(r => !r.fork)
      .sort((a, b) => b.stargazers_count - a.stargazers_count)
      .slice(0, MAX_REPOS);

    if (!filtered.length) {
      repoGrid.innerHTML = '<p style="color:var(--text-muted);grid-column:1/-1;text-align:center;padding:40px;">No public repositories found.</p>';
      return;
    }

    filtered.forEach(repo => {
      const lc   = langColors[repo.language] || '#8a8578';
      const card = document.createElement('a');
      card.href   = repo.html_url;
      card.target = '_blank';
      card.rel    = 'noopener noreferrer';
      card.classList.add('repo-card', 'reveal');
      card.innerHTML = `
        <div class="repo-header"><i class="fas fa-book-open"></i><span class="repo-name">${esc(repo.name)}</span></div>
        <p class="repo-desc">${esc(repo.description || 'No description provided.')}</p>
        <div class="repo-footer">
          <span class="repo-stat"><i class="fas fa-star"></i> ${repo.stargazers_count}</span>
          <span class="repo-stat"><i class="fas fa-code-branch"></i> ${repo.forks_count}</span>
          ${repo.language ? `<span class="repo-lang"><span class="lang-dot" style="background:${lc}"></span>${esc(repo.language)}</span>` : ''}
        </div>`;
      repoGrid.appendChild(card);
      observer.observe(card);
    });

  } catch (err) {
    console.error(err);
    document.getElementById('repoGrid').innerHTML = '';
    document.getElementById('repoError').classList.remove('hidden');
  }
}

function esc(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

fetchGitHub();

// ── CONTACT FORM VALIDATION ──
const form    = document.getElementById('contactForm');
const success = document.getElementById('formSuccess');

function setErr(id, errId, msg) {
  document.getElementById(id).classList.toggle('error', !!msg);
  document.getElementById(errId).textContent = msg;
  return !!msg;
}

form.addEventListener('submit', e => {
  e.preventDefault();
  success.classList.add('hidden');

  // Clear previous errors
  ['fname','femail','fsubject','fmessage'].forEach(id => {
    document.getElementById(id).classList.remove('error');
    document.getElementById(id + 'Error').textContent = '';
  });

  const name    = document.getElementById('fname').value.trim();
  const email   = document.getElementById('femail').value.trim();
  const subject = document.getElementById('fsubject').value.trim();
  const message = document.getElementById('fmessage').value.trim();
  let   hasErr  = false;

  if (name.length < 2)    hasErr = setErr('fname',    'fnameError',    'Please enter your full name.') || hasErr;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) hasErr = setErr('femail', 'femailError', 'Please enter a valid email.') || hasErr;
  if (subject.length < 3) hasErr = setErr('fsubject', 'fsubjectError', 'Please enter a subject.') || hasErr;
  if (message.length < 10) hasErr = setErr('fmessage', 'fmessageError', 'Message must be at least 10 characters.') || hasErr;

  if (!hasErr) {
    form.reset();
    success.classList.remove('hidden');
    setTimeout(() => success.classList.add('hidden'), 5000);
  }
});

['fname','femail','fsubject','fmessage'].forEach(id => {
  document.getElementById(id).addEventListener('input', () => {
    document.getElementById(id).classList.remove('error');
    document.getElementById(id + 'Error').textContent = '';
  });
});
