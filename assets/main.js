const navBtn = document.querySelector('.menu-toggle');
const nav = document.querySelector('.site-nav');
if (navBtn) navBtn.addEventListener('click', () => nav.classList.toggle('open'));

const DB_KEYS = {
  users: 'sbg_users',
  session: 'sbg_session',
  ideas: 'sbg_ideas',
  plans: 'sbg_plans',
  contact: 'sbg_contacts'
};

const getData = (k, fallback=[]) => JSON.parse(localStorage.getItem(k) || JSON.stringify(fallback));
const setData = (k, data) => localStorage.setItem(k, JSON.stringify(data));
const user = JSON.parse(localStorage.getItem(DB_KEYS.session) || 'null');

const authBadge = document.getElementById('authBadge');
if (authBadge) authBadge.textContent = user ? `Logged in as ${user.email} (${user.plan || 'free'})` : 'Not logged in';

const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = loginForm.email.value.trim().toLowerCase();
    const password = loginForm.password.value.trim();
    if (!email || !password) return;
    const users = getData(DB_KEYS.users);
    let found = users.find(u => u.email === email);
    if (!found) {
      found = { email, password, plan: 'free', role: 'user' };
      users.push(found);
      setData(DB_KEYS.users, users);
    }
    if (found.password !== password) return alert('Invalid password.');
    localStorage.setItem(DB_KEYS.session, JSON.stringify(found));
    window.location.href = 'dashboard.html';
  });
}

const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) logoutBtn.onclick = () => { localStorage.removeItem(DB_KEYS.session); location.href='index.html'; };

const planButtons = document.querySelectorAll('[data-plan]');
planButtons.forEach(btn => btn.addEventListener('click', () => {
  if (!user) return alert('Please login first.');
  const users = getData(DB_KEYS.users);
  const idx = users.findIndex(u => u.email === user.email);
  users[idx].plan = btn.dataset.plan;
  setData(DB_KEYS.users, users);
  localStorage.setItem(DB_KEYS.session, JSON.stringify(users[idx]));
  alert(`Subscription updated to ${btn.dataset.plan.toUpperCase()}.`);
}));

const aiForm = document.getElementById('aiPlanForm');
if (aiForm) {
  aiForm.addEventListener('submit', e => {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(aiForm).entries());
    const plan = generatePlan(fields);
    document.getElementById('planOutput').innerHTML = renderPlan(plan);
    const plans = getData(DB_KEYS.plans);
    plans.push({ ...plan, createdAt: new Date().toISOString(), user: user?.email || 'guest' });
    setData(DB_KEYS.plans, plans);
  });
}

function generatePlan(f) {
  return {
    idea: f.idea,
    executive: `${f.idea} targets ${f.market} in ${f.location} with a ${f.revenueModel} model, optimized for ${f.budget} budget execution.`,
    market: `Market demand in ${f.location} for ${f.industry} is growing due to digital adoption and investor appetite for scalable models.`,
    swot: `Strength: innovative positioning. Weakness: early brand awareness. Opportunity: cross-border scaling. Threat: high competition.`,
    marketing: `Deploy content marketing, partnerships, and performance ads with localized messaging in key regions.`,
    financials: `Year 1 setup and traction; Year 2 break-even targets; Year 3 expansion with improved margins through automation.`,
    risk: `Manage compliance risk by region, maintain cash runway buffers, and diversify customer acquisition channels.`,
    growth: `Phase 1 authority building, Phase 2 monetization acceleration, Phase 3 global expansion and strategic partnerships.`
  };
}

function renderPlan(p) {
  return `<div class="card"><h3>${p.idea}</h3>
  <p><strong>Executive Summary:</strong> ${p.executive}</p>
  <p><strong>Market Analysis:</strong> ${p.market}</p>
  <p><strong>SWOT:</strong> ${p.swot}</p>
  <p><strong>Marketing Strategy:</strong> ${p.marketing}</p>
  <p><strong>Financial Projections:</strong> ${p.financials}</p>
  <p><strong>Risk Analysis:</strong> ${p.risk}</p>
  <p><strong>3-Year Growth Strategy:</strong> ${p.growth}</p>
  </div>`;
}

const downloadBtn = document.getElementById('downloadPdf');
if (downloadBtn) downloadBtn.addEventListener('click', () => {
  if (!user || !['pro','enterprise'].includes(user.plan)) return alert('PDF downloads are for Pro/Enterprise subscribers only.');
  const text = document.getElementById('planOutput').innerText.trim();
  if (!text) return alert('Generate a plan first.');
  if (window.jspdf) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.setFontSize(12);
    doc.text(text, 10, 10, { maxWidth: 190 });
    doc.save('samoan-brothers-business-plan.pdf');
  } else {
    const blob = new Blob([text], { type: 'application/pdf' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download='business-plan.pdf'; a.click();
  }
});

const ideaFilter = document.getElementById('ideaFilter');
if (ideaFilter) {
  ideaFilter.addEventListener('change', () => {
    document.querySelectorAll('[data-industry]').forEach(card => {
      card.style.display = ideaFilter.value === 'all' || card.dataset.industry === ideaFilter.value ? 'block' : 'none';
    });
  });
}

const blogSearch = document.getElementById('blogSearch');
if (blogSearch) {
  blogSearch.addEventListener('input', () => {
    const q = blogSearch.value.toLowerCase();
    document.querySelectorAll('[data-post]').forEach(post => {
      post.style.display = post.innerText.toLowerCase().includes(q) ? 'block' : 'none';
    });
  });
}

const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    const payload = Object.fromEntries(new FormData(contactForm).entries());
    const contacts = getData(DB_KEYS.contact);
    contacts.push({ ...payload, createdAt: new Date().toISOString() });
    setData(DB_KEYS.contact, contacts);
    alert('Message sent successfully.');
    contactForm.reset();
  });
}

const dashboardRoot = document.getElementById('dashboardRoot');
if (dashboardRoot) {
  const users = getData(DB_KEYS.users); const plans = getData(DB_KEYS.plans); const contacts = getData(DB_KEYS.contact);
  dashboardRoot.innerHTML = `
    <div class="grid cards-3">
      <div class="card"><h3>${users.length}</h3><p>Registered Users</p></div>
      <div class="card"><h3>${plans.length}</h3><p>Generated Plans</p></div>
      <div class="card"><h3>${contacts.length}</h3><p>Contact Inquiries</p></div>
    </div>
    <h3>Recent AI Plans</h3>
    <table class="table"><thead><tr><th>User</th><th>Idea</th><th>Date</th></tr></thead><tbody>
      ${plans.slice(-8).reverse().map(p=>`<tr><td>${p.user}</td><td>${p.idea}</td><td>${new Date(p.createdAt).toLocaleDateString()}</td></tr>`).join('') || '<tr><td colspan="3">No plans yet.</td></tr>'}
    </tbody></table>
  `;
}
