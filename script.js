// ZAURAK Leads — Logique applicative
// Persistance via localStorage, génération d'emails via templates intelligents

const STORAGE_KEY = 'zaurak_leads_sgo';

// Charge depuis localStorage ou utilise data.js par défaut
function loadLeads() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) return JSON.parse(saved);
  return [...LEADS];
}

function saveLeads() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.leads));
}

const state = {
  leads: loadLeads(),
  search: '',
  category: '',
  status: '',
  fresh: '',
  view: localStorage.getItem('zaurak_view') || 'cards',
  theme: localStorage.getItem('zaurak_theme') || 'light',
  template: 'default',
  sortByScore: false,
  calMonth: new Date().getMonth(),
  calYear: new Date().getFullYear()
};

// Init theme
document.documentElement.setAttribute('data-theme', state.theme);

// ============ SCORING ============
function leadScore(l) {
  let score = 0;
  if (!l.site) score += 25;
  if ((l.note || 0) >= 4.5) score += 15;
  else if ((l.note || 0) >= 4) score += 8;
  if ((l.nbAvis || 0) >= 100) score += 15;
  else if ((l.nbAvis || 0) >= 50) score += 8;
  else if ((l.nbAvis || 0) >= 20) score += 4;
  if (l.painPoints) score += l.painPoints.length * 5;
  if (l.statut === 'client') score = 0;
  if (l.statut === 'rejete') score = 0;
  return Math.min(score, 99);
}

// ============ TEMPLATES D'EMAILS PERSONNALISÉS ============
// Pas besoin d'IA API : templates intelligents par catégorie + pain points

const SIGNATURE = `\n\nCordialement,\nZAURAK\nCréation de sites & automatisations pour entreprises locales\nzaurak.com`;

// ============ TEMPLATES MULTIPLES ============
const TEMPLATES = {
  default: { label: '⚖ Pro', fn: (l) => generateEmailDefault(l) },
  direct:  { label: '🎯 Direct', fn: (l) => generateEmailDirect(l) },
  friendly:{ label: '😊 Convivial', fn: (l) => generateEmailFriendly(l) },
  short:   { label: '⚡ Court', fn: (l) => generateEmailShort(l) }
};

function generateEmailDirect(l) {
  return `Bonjour,\n\nJe vais être direct : j'ai vu que ${l.nom} n'a pas de site web (ou un site limité), et avec ${l.nbAvis} avis à ${l.note}/5, vous laissez clairement de l'argent sur la table.\n\nJe crée des sites pour les commerces de Saint-Georges-d'Orques. Premier site offert pour vous prouver le résultat.\n\nOn s'appelle 10 minutes ?` + SIGNATURE;
}

function generateEmailFriendly(l) {
  return `Hello !\n\nJe suis tombé sur ${l.nom} et franchement vos ${l.nbAvis} avis (${l.note}/5) sont impressionnants. On voit que vos clients vous adorent ! 😊\n\nDu coup je me disais : avec une présence en ligne au top (site moderne, réservation/commande facile), vous pourriez en attirer encore plus. C'est ce que je fais pour les commerces du coin.\n\nÇa vous dit qu'on en parle autour d'un café ?` + SIGNATURE;
}

function generateEmailShort(l) {
  return `Bonjour,\n\nSite web pour ${l.nom} ? Premier site offert pour les commerces de Saint-Georges-d'Orques. 10 min de call cette semaine ?\n\nZAURAK`;
}

function applyVariables(text, lead) {
  return text
    .replace(/\{nom\}/g, lead.nom)
    .replace(/\{type\}/g, lead.type)
    .replace(/\{ville\}/g, "Saint-Georges-d'Orques")
    .replace(/\{note\}/g, lead.note || '?')
    .replace(/\{avis\}/g, lead.nbAvis || '0')
    .replace(/\{telephone\}/g, lead.telephone || '')
    .replace(/\{adresse\}/g, lead.adresse || '');
}

function generateEmail(lead, templateKey) {
  const key = templateKey || state.template || 'default';
  let text;
  if (key !== 'default' && TEMPLATES[key]) text = TEMPLATES[key].fn(lead);
  else text = generateEmailDefault(lead);
  return applyVariables(text, lead);
}

function generateEmailDefault(lead) {
  const accroches = {
    restauration: `Bonjour,\n\nJe me permets de vous écrire car j'ai découvert ${lead.nom} et j'ai été impressionné par vos ${lead.nbAvis} avis Google (note de ${lead.note}/5). Vous avez clairement une clientèle fidèle.`,
    alimentation: `Bonjour,\n\nClient potentiel de Saint-Georges-d'Orques, je suis tombé sur ${lead.nom} et vos ${lead.nbAvis} avis Google parlent d'eux-mêmes (${lead.note}/5).`,
    beaute: `Bonjour,\n\nJe vous contacte car j'ai remarqué que ${lead.nom} a une excellente réputation à Saint-Georges-d'Orques (${lead.note}/5 sur Google avec ${lead.nbAvis} avis).`,
    artisan: `Bonjour,\n\nJe me permets de vous contacter après avoir vu votre travail à Saint-Georges-d'Orques. Avec ${lead.nbAvis} avis et une note de ${lead.note}/5, vous avez clairement la confiance de vos clients.`,
    commerce: `Bonjour,\n\nJ'ai découvert ${lead.nom} en cherchant des commerces locaux à Saint-Georges-d'Orques. Vos ${lead.nbAvis} avis (${lead.note}/5) montrent une vraie qualité de service.`,
    vin: `Bonjour,\n\nPassionné des vins du Languedoc, j'ai découvert ${lead.nom}. Votre réputation (${lead.note}/5, ${lead.nbAvis} avis) reflète bien le patrimoine viticole de Saint-Georges-d'Orques.`,
    service: `Bonjour,\n\nJe me permets de vous contacter au sujet de ${lead.nom}. Vos ${lead.nbAvis} avis Google (${lead.note}/5) témoignent d'un travail de qualité.`
  };

  const propositions = {
    restauration: `un site moderne avec menu en ligne, réservation directe et galerie photo qui donne envie`,
    alimentation: `un site avec Click & Collect, présentation des produits et système de précommande`,
    beaute: `un site avec prise de rendez-vous en ligne 24/7, galerie de réalisations et avis clients intégrés`,
    artisan: `un site vitrine avec portfolio de réalisations, demande de devis en ligne et référencement local`,
    commerce: `un site avec catalogue produits, horaires à jour et présence Google My Business optimisée`,
    vin: `une boutique en ligne moderne, présentation du domaine et système de commande direct`,
    service: `un site professionnel avec présentation claire de l'offre et système de contact optimisé`
  };

  const accroche = accroches[lead.categorie] || accroches.service;
  const proposition = propositions[lead.categorie] || propositions.service;

  let painSection = '';
  if (lead.painPoints && lead.painPoints.length > 0) {
    painSection = `\n\nEn parcourant vos retours clients et votre présence en ligne, j'ai noté quelques points qui pourraient être améliorés :\n${lead.painPoints.map(p => `  • ${p}`).join('\n')}\n\nC'est exactement ce que je peux résoudre pour vous.`;
  }

  const offre = `\n\nJe propose à ${lead.nom} de créer ${proposition}.\n\nMon approche est simple : je m'occupe de tout (design, mise en ligne, référencement Google) et vous recevez plus de clients sans vous prendre la tête. Premier site offert pour les commerces de Saint-Georges-d'Orques.`;

  const cta = `\n\nÊtes-vous disponible 15 minutes cette semaine pour en discuter autour d'un café ? Je suis basé sur Montpellier.`;

  return accroche + painSection + offre + cta + SIGNATURE;
}

// ============ RENDU ============
function getStars(note) {
  const full = Math.floor(note);
  const half = note - full >= 0.5;
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(5 - full - (half ? 1 : 0));
}

function renderStats() {
  const leads = state.leads;
  const count = (s) => leads.filter(l => l.statut === s).length;
  const total = leads.length;
  document.getElementById('statTotal').textContent = total;
  document.getElementById('statNouveau').textContent = count('nouveau');
  document.getElementById('statContacte').textContent = count('contacte');
  document.getElementById('statRelance').textContent = count('relance');
  document.getElementById('statClient').textContent = count('client');
  document.getElementById('statRejete').textContent = count('rejete');
  const avgNote = total ? (leads.reduce((s, l) => s + (l.note || 0), 0) / total).toFixed(1) : '0.0';
  document.getElementById('statNote').textContent = avgNote;
  document.getElementById('statAvis').textContent = leads.reduce((s, l) => s + (l.nbAvis || 0), 0);
  const conv = total ? Math.round((count('client') / total) * 100) : 0;
  document.getElementById('statConv').textContent = conv + '%';
  document.getElementById('donutNum').textContent = total;
  renderDonut();
}

function renderDonut() {
  const leads = state.leads;
  const segments = [
    { count: leads.filter(l => l.statut === 'nouveau').length, color: '#3b82f6' },
    { count: leads.filter(l => l.statut === 'contacte').length, color: '#eab308' },
    { count: leads.filter(l => l.statut === 'relance').length, color: '#f97316' },
    { count: leads.filter(l => l.statut === 'client').length, color: '#10b981' },
    { count: leads.filter(l => l.statut === 'rejete').length, color: '#ef4444' }
  ];
  const total = segments.reduce((s, x) => s + x.count, 0);
  const svg = document.getElementById('donutChart');
  if (!svg) return;

  const cx = 60, cy = 60, r = 48, sw = 14;
  let html = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#f1f5f9" stroke-width="${sw}"/>`;

  if (total === 0) { svg.innerHTML = html; return; }

  const C = 2 * Math.PI * r;
  let offset = 0;
  segments.forEach(seg => {
    if (seg.count === 0) return;
    const len = (seg.count / total) * C;
    html += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${seg.color}" stroke-width="${sw}"
      stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-offset}"
      transform="rotate(-90 ${cx} ${cy})" stroke-linecap="butt"/>`;
    offset += len;
  });
  svg.innerHTML = html;
}

function showToast(msg) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2500);
}

function formatDate(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
}

function filteredLeads() {
  const now = Date.now();
  const day = 86400000;
  let result = state.leads.filter(l => {
    const matchSearch = !state.search ||
      l.nom.toLowerCase().includes(state.search) ||
      l.type.toLowerCase().includes(state.search) ||
      (l.adresse || '').toLowerCase().includes(state.search) ||
      (l.tags || []).some(t => t.toLowerCase().includes(state.search));
    const matchCat = !state.category || l.categorie === state.category;
    const matchStatus = !state.status || l.statut === state.status;
    let matchFresh = true;
    if (state.fresh === 'new7') {
      matchFresh = l.createdAt && (now - new Date(l.createdAt).getTime()) < 7 * day;
    } else if (state.fresh === 'cold14') {
      const last = l.lastAction ? new Date(l.lastAction).getTime() : 0;
      matchFresh = !last || (now - last) > 14 * day;
    } else if (state.fresh === 'due') {
      matchFresh = (l.tasks || []).some(t => !t.done && new Date(t.date).getTime() < now);
    } else if (state.fresh === 'today') {
      // Top 5 leads à contacter : score élevé + nouveau + pas de tâches en retard
      matchFresh = false; // sera filtré ensuite
    }
    return matchSearch && matchCat && matchStatus && matchFresh;
  });

  // Cas spécial : "à contacter aujourd'hui" → top 5 par score parmi les nouveaux
  if (state.fresh === 'today') {
    result = state.leads
      .filter(l => l.statut === 'nouveau' && (!state.category || l.categorie === state.category))
      .sort((a, b) => leadScore(b) - leadScore(a))
      .slice(0, 5);
  }
  if (state.sortByScore) {
    result = [...result].sort((a, b) => leadScore(b) - leadScore(a));
  }
  return result;
}

const CATEGORY_META = {
  alimentation: { label: 'Alimentation', icon: '🥖', order: 1 },
  restauration: { label: 'Restauration', icon: '🍽', order: 2 },
  beaute:       { label: 'Beauté & Bien-être', icon: '💆', order: 3 },
  artisan:      { label: 'Artisans', icon: '🔧', order: 4 },
  commerce:     { label: 'Commerces', icon: '🛍', order: 5 },
  vin:          { label: 'Vin & Viticulture', icon: '🍷', order: 6 },
  service:      { label: 'Services', icon: '⚙', order: 7 },
  medical:      { label: 'Médical & Santé', icon: '⚕', order: 8 },
  autre:        { label: 'Autres', icon: '📌', order: 99 }
};

function leadCardHTML(l) {
  const score = leadScore(l);
  const showScore = state.sortByScore && score > 0;
  return `
    <div class="lead-card ${showScore ? 'has-score' : ''}" data-id="${l.id}">
      ${showScore ? `<span class="lead-score">⚡ ${score}</span>` : ''}
      <div class="lead-header">
        <div>
          <div class="lead-name">${l.nom}</div>
          <div class="lead-type">${l.type}</div>
        </div>
        <span class="lead-status status-${l.statut}">${l.statut}</span>
      </div>
      ${l.adresse ? `<div class="lead-info">📍 ${l.adresse}</div>` : ''}
      ${l.telephone ? `<div class="lead-info">📞 ${l.telephone}</div>` : ''}
      ${l.site ? `<div class="lead-info">🌐 ${l.site}</div>` : '<div class="lead-info" style="color:var(--red)">⚠ Pas de site web</div>'}
      <div class="lead-rating">
        <span class="stars">${getStars(l.note || 0)}</span>
        <span class="rating-text">${l.note || '?'}/5 · ${l.nbAvis || 0} avis</span>
      </div>
      ${l.painPoints && l.painPoints.length ? `
        <div class="lead-pains">
          ${l.painPoints.slice(0,2).map(p => `<span class="pain-tag">${p}</span>`).join('')}
        </div>` : ''}
      ${l.lastAction ? `<div class="lead-meta"><span>Dernière action</span><span>${formatDate(l.lastAction)}</span></div>` : ''}
    </div>`;
}

function renderLeads() {
  const grid = document.getElementById('leadsGrid');
  const leads = filteredLeads();
  if (leads.length === 0) {
    grid.innerHTML = '<p style="color:var(--text-dim);text-align:center;padding:60px;">Aucun lead trouvé.</p>';
    return;
  }

  // Regrouper par catégorie
  const groups = {};
  leads.forEach(l => {
    const cat = l.categorie || 'autre';
    if (!groups[cat]) groups[cat] = [];
    groups[cat].push(l);
  });

  // Trier les catégories selon l'ordre défini
  const sortedCats = Object.keys(groups).sort((a, b) => {
    const oa = (CATEGORY_META[a] || CATEGORY_META.autre).order;
    const ob = (CATEGORY_META[b] || CATEGORY_META.autre).order;
    return oa - ob;
  });

  grid.innerHTML = sortedCats.map(cat => {
    const meta = CATEGORY_META[cat] || CATEGORY_META.autre;
    const groupLeads = groups[cat];
    return `
      <section class="category-group">
        <div class="category-header">
          <div class="category-title">
            <span class="category-icon">${meta.icon}</span>
            <h2>${meta.label}</h2>
          </div>
          <span class="category-count">${groupLeads.length} lead${groupLeads.length > 1 ? 's' : ''}</span>
        </div>
        <div class="category-grid">
          ${groupLeads.map(leadCardHTML).join('')}
        </div>
      </section>
    `;
  }).join('');

  document.querySelectorAll('.lead-card').forEach(card => {
    card.addEventListener('click', () => openModal(parseInt(card.dataset.id)));
  });
}

function render() {
  renderStats();
  if (state.view === 'kanban') {
    document.getElementById('leadsGrid').style.display = 'none';
    document.getElementById('kanbanBoard').style.display = 'grid';
    renderKanban();
  } else {
    document.getElementById('leadsGrid').style.display = 'block';
    document.getElementById('kanbanBoard').style.display = 'none';
    renderLeads();
  }
  renderMarkers();
  renderTasks();
  renderCalendar();
  renderActivity();
}

// ============ MINI CALENDRIER ============
function renderCalendar() {
  const cal = document.getElementById('miniCalendar');
  if (!cal) return;
  const year = state.calYear, month = state.calMonth;
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const startDay = (first.getDay() + 6) % 7; // Lundi = 0
  const monthName = first.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  const today = new Date(); today.setHours(0,0,0,0);

  // Récupérer tous les jours qui ont des tâches
  const taskDays = new Set();
  state.leads.forEach(l => (l.tasks || []).forEach(t => {
    if (!t.done) {
      const d = new Date(t.date);
      if (d.getFullYear() === year && d.getMonth() === month) taskDays.add(d.getDate());
    }
  }));

  let html = `
    <div class="cal-header">
      <button id="calPrev">‹</button>
      <span>${monthName}</span>
      <button id="calNext">›</button>
    </div>
    <div class="cal-grid">
      ${['L','M','M','J','V','S','D'].map(d => `<div class="cal-day-name">${d}</div>`).join('')}
  `;
  for (let i = 0; i < startDay; i++) html += '<div class="cal-day empty"></div>';
  for (let d = 1; d <= last.getDate(); d++) {
    const date = new Date(year, month, d);
    const isToday = date.getTime() === today.getTime();
    const hasTask = taskDays.has(d);
    html += `<div class="cal-day ${isToday ? 'today' : ''} ${hasTask ? 'has-task' : ''}">${d}</div>`;
  }
  html += '</div>';
  cal.innerHTML = html;

  document.getElementById('calPrev').onclick = () => {
    state.calMonth--;
    if (state.calMonth < 0) { state.calMonth = 11; state.calYear--; }
    renderCalendar();
  };
  document.getElementById('calNext').onclick = () => {
    state.calMonth++;
    if (state.calMonth > 11) { state.calMonth = 0; state.calYear++; }
    renderCalendar();
  };
}

// ============ ACTIVITY CHART (7 derniers jours) ============
function renderActivity() {
  const svg = document.getElementById('activityChart');
  if (!svg) return;
  const now = new Date(); now.setHours(0,0,0,0);
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now); d.setDate(d.getDate() - i);
    days.push({ date: d, count: 0 });
  }
  state.leads.forEach(l => (l.history || []).forEach(h => {
    const hd = new Date(h.date); hd.setHours(0,0,0,0);
    days.forEach(day => {
      if (day.date.getTime() === hd.getTime()) day.count++;
    });
  }));

  const max = Math.max(1, ...days.map(d => d.count));
  const W = 200, H = 60, pad = 4;
  const bw = (W - pad * 2) / 7;
  let html = '';
  days.forEach((d, i) => {
    const h = (d.count / max) * (H - pad * 2);
    const x = pad + i * bw + 2;
    const y = H - pad - h;
    html += `<rect x="${x}" y="${y}" width="${bw - 4}" height="${h}" rx="2" fill="var(--primary)" opacity="${d.count > 0 ? 0.8 : 0.15}"/>`;
  });
  svg.innerHTML = html;
}

// ============ TASKS PANEL ============
function renderTasks() {
  const all = [];
  state.leads.forEach(l => {
    (l.tasks || []).forEach((t, i) => {
      if (!t.done) all.push({ ...t, leadId: l.id, leadName: l.nom, idx: i });
    });
  });
  all.sort((a, b) => new Date(a.date) - new Date(b.date));
  const today = new Date(); today.setHours(0,0,0,0);
  const inWeek = new Date(today); inWeek.setDate(inWeek.getDate() + 7);
  const upcoming = all.filter(t => new Date(t.date) <= inWeek);

  document.getElementById('tasksCount').textContent = upcoming.length;
  const list = document.getElementById('tasksList');
  if (upcoming.length === 0) {
    list.innerHTML = '<div class="task-empty">Aucune tâche cette semaine 🎉</div>';
    return;
  }
  list.innerHTML = upcoming.map(t => {
    const d = new Date(t.date);
    const isOverdue = d < today;
    const isToday = d.getTime() === today.getTime();
    const cls = isOverdue ? 'overdue' : (isToday ? 'today' : '');
    return `<div class="task-item ${cls}" data-lead="${t.leadId}">
      <span class="task-date">${formatDate(t.date)}</span>
      <span class="task-text">${t.text}</span>
      <span class="task-lead">${t.leadName}</span>
    </div>`;
  }).join('');
  list.querySelectorAll('.task-item').forEach(el => {
    el.onclick = () => openModal(parseInt(el.dataset.lead));
  });
}

// ============ KANBAN ============
const KANBAN_COLS = [
  { key: 'nouveau', label: 'Nouveaux', dot: 'dot-blue' },
  { key: 'contacte', label: 'Contactés', dot: 'dot-yellow' },
  { key: 'relance', label: 'Relancés', dot: 'dot-orange' },
  { key: 'client', label: 'Clients', dot: 'dot-green' },
  { key: 'rejete', label: 'Rejetés', dot: 'dot-red' }
];

function renderKanban() {
  const board = document.getElementById('kanbanBoard');
  const leads = filteredLeads();
  board.innerHTML = KANBAN_COLS.map(col => {
    const colLeads = leads.filter(l => l.statut === col.key);
    return `
      <div class="kanban-col" data-status="${col.key}">
        <div class="kanban-col-header">
          <div class="kanban-col-title"><span class="dot ${col.dot}"></span>${col.label}</div>
          <span class="kanban-col-count">${colLeads.length}</span>
        </div>
        <div class="kanban-cards">
          ${colLeads.map(l => `
            <div class="kanban-card" draggable="true" data-id="${l.id}">
              <div class="kanban-card-name">${l.nom}</div>
              <div class="kanban-card-type">${l.type}</div>
              <div class="kanban-card-meta">
                <span>⭐ ${l.note}/5</span>
                <span class="kanban-card-score">⚡${leadScore(l)}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }).join('');

  // Drag & drop
  let dragId = null;
  board.querySelectorAll('.kanban-card').forEach(card => {
    card.ondragstart = (e) => {
      dragId = parseInt(card.dataset.id);
      card.classList.add('dragging');
    };
    card.ondragend = () => card.classList.remove('dragging');
    card.onclick = () => openModal(parseInt(card.dataset.id));
  });
  board.querySelectorAll('.kanban-col').forEach(col => {
    col.ondragover = (e) => { e.preventDefault(); col.classList.add('drag-over'); };
    col.ondragleave = () => col.classList.remove('drag-over');
    col.ondrop = (e) => {
      e.preventDefault();
      col.classList.remove('drag-over');
      const lead = state.leads.find(l => l.id === dragId);
      if (lead && lead.statut !== col.dataset.status) {
        addHistory(lead, `Statut → ${col.dataset.status}`);
        lead.statut = col.dataset.status;
        lead.lastAction = new Date().toISOString();
        saveLeads();
        render();
        showToast(`${lead.nom} → ${col.dataset.status}`);
      }
    };
  });
}

function addHistory(lead, text) {
  if (!lead.history) lead.history = [];
  lead.history.unshift({ date: new Date().toISOString(), text });
  if (lead.history.length > 50) lead.history.pop();
}

// ============ MODAL DETAILS ============
function openModal(id) {
  const lead = state.leads.find(l => l.id === id);
  if (!lead) return;
  let currentTemplate = state.template;
  let email = generateEmail(lead, currentTemplate);
  const statuses = ['nouveau', 'contacte', 'relance', 'client', 'rejete'];
  const score = leadScore(lead);

  document.getElementById('modalBody').innerHTML = `
    <h2>${lead.nom} ${score > 0 ? `<span class="lead-score" style="position:static;display:inline-block;margin-left:8px;">⚡ ${score}</span>` : ''}</h2>
    <p class="modal-type">${lead.type}</p>

    <div class="modal-section">
      <h3>Informations</h3>
      <p>${lead.adresse || '—'}</p>
      ${lead.telephone ? `<p>📞 ${lead.telephone} <a href="tel:${lead.telephone.replace(/\s/g,'')}" class="call-btn" id="callBtn">📞 Appeler</a></p>` : ''}
      ${lead.email ? `<p>✉ ${lead.email}</p>` : ''}
      ${lead.site ? `<p>🌐 ${lead.site}</p>` : '<p style="color:var(--red)">⚠ Aucun site web — opportunité !</p>'}
      <p>⭐ ${lead.note}/5 (${lead.nbAvis} avis)</p>
      ${lead.relanceCount ? `<p style="font-size:12px;color:var(--text-dim);margin-top:6px">🔄 Relancé ${lead.relanceCount} fois</p>` : ''}
      ${lead.dnd ? `<p style="font-size:12px;color:var(--yellow);margin-top:4px">🚫 ${lead.dnd}</p>` : ''}
      <div class="quick-actions" style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-gold" id="demoBtn">💎 Site démo</button>
        <button class="btn btn-ghost" id="mapBtn">🗺 Google Maps</button>
        <button class="btn btn-ghost" id="searchBtn">🔎 Chercher leur web</button>
      </div>
    </div>

    <div class="modal-section">
      <h3>Réponse reçue</h3>
      <label style="display:flex;align-items:center;gap:8px;font-size:13px;margin-bottom:6px;cursor:pointer">
        <input type="checkbox" id="repliedCheck" ${lead.replied ? 'checked' : ''}>
        <span>Le lead m'a répondu</span>
      </label>
      <textarea class="notes-input" id="replyText" placeholder="Copie-colle leur réponse ici..." style="display:${lead.replied ? 'block' : 'none'}">${lead.replyText || ''}</textarea>
    </div>

    <div class="modal-section">
      <h3>Ne pas déranger</h3>
      <input type="text" class="tag-input" id="dndInput" placeholder="Ex: Fermé le dimanche, pas avant 14h..." value="${lead.dnd || ''}" style="width:100%">
    </div>

    <div class="modal-section">
      <h3>Tags</h3>
      <div class="tags-container" id="tagsContainer">
        ${(lead.tags || []).map((t, i) => `<span class="tag">${t}<span class="tag-del" data-tag="${i}">×</span></span>`).join('')}
      </div>
      <div style="display:flex;gap:8px"><input type="text" class="tag-input" id="tagInput" placeholder="Ajouter un tag (ex: gros budget, à éviter...)"><button class="btn btn-ghost" id="addTagBtn">+</button></div>
    </div>

    ${lead.painPoints && lead.painPoints.length ? `
    <div class="modal-section">
      <h3>Pain points identifiés</h3>
      <div class="lead-pains">
        ${lead.painPoints.map(p => `<span class="pain-tag">${p}</span>`).join('')}
      </div>
    </div>` : ''}

    <div class="modal-section">
      <h3>Statut</h3>
      <div class="status-changer">
        ${statuses.map(s => `<button data-status="${s}" class="${lead.statut === s ? 'active' : ''}">${s}</button>`).join('')}
      </div>
      ${lead.lastAction ? `<p class="last-action">Dernière action : ${formatDate(lead.lastAction)}</p>` : ''}
    </div>

    <div class="modal-section">
      <h3>Tâches & rappels</h3>
      <div class="task-list-modal" id="taskListModal">
        ${(lead.tasks || []).map((t, i) => `
          <div class="task-row ${t.done ? 'done' : ''}">
            <input type="checkbox" data-task="${i}" ${t.done ? 'checked' : ''}>
            <span>${formatDate(t.date)} — ${t.text}</span>
            <button class="del" data-del="${i}">×</button>
          </div>
        `).join('')}
      </div>
      <div class="task-form">
        <input type="date" id="taskDate" value="${new Date().toISOString().slice(0,10)}">
        <input type="text" id="taskText" placeholder="Ex: Appeler pour un RDV">
        <button id="addTaskBtn">Ajouter</button>
      </div>
    </div>

    <div class="modal-section">
      <h3>Notes personnelles</h3>
      <textarea class="notes-input" id="notesInput" placeholder="Ajoute des notes sur ce lead...">${lead.notes || ''}</textarea>
    </div>

    ${lead.history && lead.history.length ? `
    <div class="modal-section">
      <h3>Historique</h3>
      <div class="history-list">
        ${lead.history.map(h => `<div class="history-item"><span class="history-date">${formatDate(h.date)}</span><span class="history-text">${h.text}</span></div>`).join('')}
      </div>
    </div>` : ''}

    <div class="modal-section">
      <h3>Email personnalisé</h3>
      <div class="template-selector">
        ${Object.entries(TEMPLATES).map(([k, v]) => `<button class="template-btn ${k === currentTemplate ? 'active' : ''}" data-tpl="${k}">${v.label}</button>`).join('')}
      </div>
      <div class="email-box" id="emailBox">${email}</div>
      <div class="email-actions">
        <button class="btn btn-gold" id="sendBtn">📧 Envoyer</button>
        <button class="btn btn-ghost" id="copyBtn">📋 Copier</button>
        <button class="btn btn-ghost" id="regenBtn">🔄 Régénérer</button>
      </div>
    </div>
  `;

  document.getElementById('modal').classList.remove('hidden');

  const refreshEmail = () => {
    email = generateEmail(lead, currentTemplate);
    document.getElementById('emailBox').textContent = email;
  };

  // Templates
  document.querySelectorAll('.template-btn').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('.template-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentTemplate = btn.dataset.tpl;
      state.template = currentTemplate;
      refreshEmail();
    };
  });

  document.getElementById('copyBtn').onclick = () => {
    navigator.clipboard.writeText(email);
    showToast('Email copié');
  };
  document.getElementById('regenBtn').onclick = refreshEmail;

  // Send email via mailto
  document.getElementById('sendBtn').onclick = () => {
    const to = lead.email || '';
    const subject = encodeURIComponent(`Proposition pour ${lead.nom}`);
    const body = encodeURIComponent(email);
    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
    addHistory(lead, 'Email envoyé');
    if (lead.statut === 'nouveau') lead.statut = 'contacte';
    lead.lastAction = new Date().toISOString();
    saveLeads();
    showToast('Client mail ouvert ✉');
  };

  // Statut
  document.querySelectorAll('.status-changer button').forEach(btn => {
    btn.onclick = () => {
      const newStatus = btn.dataset.status;
      addHistory(lead, `Statut → ${newStatus}`);

      // Compteur de relances
      if (newStatus === 'relance') {
        lead.relanceCount = (lead.relanceCount || 0) + 1;
        if (lead.relanceCount >= 3) {
          showToast('⚠ 3 relances sans réponse, pense à passer en "Rejeté"');
        }
      }

      // Auto-création tâche de relance dans 5j
      if (newStatus === 'contacte' && lead.statut !== 'contacte') {
        const date5 = new Date();
        date5.setDate(date5.getDate() + 5);
        if (!lead.tasks) lead.tasks = [];
        lead.tasks.push({
          date: date5.toISOString().slice(0,10),
          text: 'Relancer si pas de réponse',
          done: false
        });
        showToast('📅 Tâche de relance créée pour dans 5 jours');
      }

      lead.statut = newStatus;
      lead.lastAction = new Date().toISOString();
      saveLeads();
      render();
      openModal(id);
    };
  });

  // Tâches : ajout
  document.getElementById('addTaskBtn').onclick = () => {
    const date = document.getElementById('taskDate').value;
    const text = document.getElementById('taskText').value.trim();
    if (!date || !text) return;
    if (!lead.tasks) lead.tasks = [];
    lead.tasks.push({ date, text, done: false });
    addHistory(lead, `Tâche ajoutée : ${text}`);
    saveLeads();
    openModal(id);
    render();
    showToast('Tâche ajoutée');
  };

  // Tâches : check / delete
  document.querySelectorAll('#taskListModal input[type="checkbox"]').forEach(cb => {
    cb.onchange = () => {
      lead.tasks[parseInt(cb.dataset.task)].done = cb.checked;
      saveLeads();
      render();
      openModal(id);
    };
  });
  document.querySelectorAll('#taskListModal .del').forEach(b => {
    b.onclick = () => {
      lead.tasks.splice(parseInt(b.dataset.del), 1);
      saveLeads();
      openModal(id);
      render();
    };
  });

  // Tags
  document.getElementById('addTagBtn').onclick = () => {
    const inp = document.getElementById('tagInput');
    const v = inp.value.trim();
    if (!v) return;
    if (!lead.tags) lead.tags = [];
    if (!lead.tags.includes(v)) lead.tags.push(v);
    saveLeads();
    openModal(id);
    render();
  };
  document.getElementById('tagInput').onkeydown = (e) => {
    if (e.key === 'Enter') document.getElementById('addTagBtn').click();
  };
  document.querySelectorAll('.tag-del').forEach(b => {
    b.onclick = () => {
      lead.tags.splice(parseInt(b.dataset.tag), 1);
      saveLeads();
      openModal(id);
      render();
    };
  });

  // Bouton appel
  if (document.getElementById('callBtn')) {
    document.getElementById('callBtn').onclick = () => {
      addHistory(lead, `Appel passé`);
      lead.lastAction = new Date().toISOString();
      saveLeads();
      showToast('Appel enregistré');
    };
  }

  // Bouton demo site
  document.getElementById('demoBtn').onclick = () => openDemoSite(lead);

  // Bouton Google Maps
  document.getElementById('mapBtn').onclick = () => {
    const q = encodeURIComponent(`${lead.nom} ${lead.adresse || "Saint-Georges-d'Orques"}`);
    window.open(`https://www.google.com/maps/search/?api=1&query=${q}`, '_blank');
  };

  // Bouton recherche web
  document.getElementById('searchBtn').onclick = () => {
    const q = encodeURIComponent(`${lead.nom} Saint-Georges-d'Orques site facebook instagram`);
    window.open(`https://www.google.com/search?q=${q}`, '_blank');
  };

  // Réponse reçue
  document.getElementById('repliedCheck').onchange = (e) => {
    lead.replied = e.target.checked;
    document.getElementById('replyText').style.display = lead.replied ? 'block' : 'none';
    if (lead.replied) addHistory(lead, 'Réponse reçue');
    saveLeads();
    render();
  };
  document.getElementById('replyText').oninput = (e) => {
    lead.replyText = e.target.value;
    saveLeads();
  };

  // Ne pas déranger
  document.getElementById('dndInput').oninput = (e) => {
    lead.dnd = e.target.value;
    saveLeads();
  };

  // Notes auto-save
  const notesInput = document.getElementById('notesInput');
  let notesTimer;
  notesInput.oninput = () => {
    clearTimeout(notesTimer);
    notesTimer = setTimeout(() => {
      lead.notes = notesInput.value;
      saveLeads();
      showToast('Notes sauvegardées');
    }, 800);
  };
}

// ============ AJOUT LEAD ============
document.getElementById('addLeadBtn').onclick = () => {
  document.getElementById('addModal').classList.remove('hidden');
};

document.getElementById('addForm').onsubmit = (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const newLead = {
    id: Math.max(0, ...state.leads.map(l => l.id)) + 1,
    nom: fd.get('nom'),
    type: fd.get('type'),
    categorie: fd.get('categorie'),
    adresse: fd.get('adresse') || '',
    telephone: fd.get('telephone') || '',
    email: fd.get('email') || '',
    site: fd.get('site') || null,
    note: parseFloat(fd.get('note')) || 0,
    nbAvis: parseInt(fd.get('nbAvis')) || 0,
    painPoints: (fd.get('painPoints') || '').split(',').map(s => s.trim()).filter(Boolean),
    statut: 'nouveau'
  };
  state.leads.push(newLead);
  saveLeads();
  render();
  document.getElementById('addModal').classList.add('hidden');
  e.target.reset();
};

// ============ EXPORT CSV ============
document.getElementById('exportBtn').onclick = () => {
  const headers = ['Nom', 'Type', 'Catégorie', 'Adresse', 'Téléphone', 'Email', 'Site', 'Note', 'Avis', 'Statut', 'Pain Points'];
  const rows = state.leads.map(l => [
    l.nom, l.type, l.categorie, l.adresse, l.telephone, l.email,
    l.site || '', l.note, l.nbAvis, l.statut, (l.painPoints || []).join(' | ')
  ]);
  const csv = [headers, ...rows]
    .map(row => row.map(c => `"${String(c).replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `zaurak-leads-sgo-${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
};

// ============ MODALS / FILTERS ============
document.getElementById('closeModal').onclick = () => document.getElementById('modal').classList.add('hidden');
document.getElementById('closeAddModal').onclick = () => document.getElementById('addModal').classList.add('hidden');
document.getElementById('modal').onclick = (e) => { if (e.target.id === 'modal') document.getElementById('modal').classList.add('hidden'); };
document.getElementById('addModal').onclick = (e) => { if (e.target.id === 'addModal') document.getElementById('addModal').classList.add('hidden'); };

document.getElementById('searchInput').oninput = (e) => { state.search = e.target.value.toLowerCase(); render(); };

// Sidebar : boutons statut
document.querySelectorAll('.stat-btn').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('.stat-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.status = btn.dataset.status;
    render();
  };
});

// Sidebar : boutons catégorie
document.querySelectorAll('.cat-btn').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.category = btn.dataset.category;
    render();
  };
});

// ============ CARTE LEAFLET ============
// Coordonnées approximatives Saint-Georges-d'Orques : 43.6336, 3.7689
const SGO_CENTER = [43.6336, 3.7689];
let map = null;
let mapMarkers = [];

function initMap() {
  if (typeof L === 'undefined') return;
  map = L.map('leadsMap', { zoomControl: true, scrollWheelZoom: false }).setView(SGO_CENTER, 14);
  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    attribution: '© OpenStreetMap © CARTO',
    subdomains: 'abcd',
    maxZoom: 20
  }).addTo(map);
  renderMarkers();
}

function renderMarkers() {
  if (!map) return;
  mapMarkers.forEach(m => map.removeLayer(m));
  mapMarkers = [];

  const goldIcon = L.divIcon({
    html: '<div style="background:#6366f1;width:16px;height:16px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 8px rgba(99,102,241,0.5);"></div>',
    className: '',
    iconSize: [16, 16],
    iconAnchor: [8, 8]
  });

  filteredLeads().forEach((l, i) => {
    // Disperse les leads autour du centre de SGO (faute de vraies coords)
    const angle = (i / state.leads.length) * 2 * Math.PI;
    const radius = 0.004 + (i % 3) * 0.002;
    const lat = l.lat || (SGO_CENTER[0] + Math.cos(angle) * radius);
    const lng = l.lng || (SGO_CENTER[1] + Math.sin(angle) * radius);
    const marker = L.marker([lat, lng], { icon: goldIcon }).addTo(map);
    marker.bindPopup(`<b>${l.nom}</b><br>${l.type}<br>⭐ ${l.note}/5 (${l.nbAvis} avis)`, { closeButton: false });
    marker.on('mouseover', () => marker.openPopup());
    marker.on('mouseout', () => marker.closePopup());
    marker.on('click', () => openModal(l.id));
    mapMarkers.push(marker);
  });
}

// ============ TOPBAR : VUE / THEME / PRIO / IMPORT ============
function setView(v) {
  state.view = v;
  localStorage.setItem('zaurak_view', v);
  document.getElementById('viewCards').classList.toggle('active', v === 'cards');
  document.getElementById('viewKanban').classList.toggle('active', v === 'kanban');
  render();
}
document.getElementById('viewCards').onclick = () => setView('cards');
document.getElementById('viewKanban').onclick = () => setView('kanban');

function updateThemeLabel() {
  const btn = document.getElementById('themeBtn');
  const isDark = state.theme === 'dark';
  btn.querySelector('.menu-icon').textContent = isDark ? '☀' : '🌙';
  btn.querySelector('.menu-label').textContent = isDark ? 'Mode clair' : 'Mode sombre';
}
document.getElementById('themeBtn').onclick = () => {
  state.theme = state.theme === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', state.theme);
  localStorage.setItem('zaurak_theme', state.theme);
  updateThemeLabel();
  showToast(state.theme === 'dark' ? '🌙 Mode sombre activé' : '☀ Mode clair activé');
};
updateThemeLabel();

// Menu "..."
document.getElementById('moreBtn').onclick = (e) => {
  e.stopPropagation();
  document.getElementById('moreMenu').classList.toggle('hidden');
};
document.addEventListener('click', (e) => {
  const menu = document.getElementById('moreMenu');
  if (!menu.contains(e.target) && e.target.id !== 'moreBtn') {
    menu.classList.add('hidden');
  }
});
// Ferme le menu après click sur un item
document.querySelectorAll('#moreMenu .menu-item').forEach(item => {
  item.addEventListener('click', () => {
    setTimeout(() => document.getElementById('moreMenu').classList.add('hidden'), 100);
  });
});

document.getElementById('prioBtn').onclick = () => {
  state.sortByScore = !state.sortByScore;
  document.getElementById('prioBtn').classList.toggle('btn-gold', state.sortByScore);
  document.getElementById('prioBtn').classList.toggle('btn-ghost', !state.sortByScore);
  showToast(state.sortByScore ? '🎯 Tri par opportunité activé' : 'Tri par défaut');
  render();
};

// CSV Import
document.getElementById('importBtn').onclick = () => document.getElementById('importFile').click();
document.getElementById('importFile').onchange = (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const text = ev.target.result;
      const lines = text.split(/\r?\n/).filter(Boolean);
      const headers = lines[0].split(',').map(h => h.replace(/^"|"$/g, '').toLowerCase().trim());
      let count = 0;
      for (let i = 1; i < lines.length; i++) {
        const cols = parseCSVLine(lines[i]);
        if (cols.length < 2) continue;
        const obj = {};
        headers.forEach((h, idx) => obj[h] = cols[idx] || '');
        const newLead = {
          id: Math.max(0, ...state.leads.map(l => l.id)) + 1 + count,
          nom: obj.nom || obj.name || `Lead ${i}`,
          type: obj.type || 'Autre',
          categorie: obj.catégorie || obj.categorie || 'autre',
          adresse: obj.adresse || obj.address || '',
          telephone: obj.téléphone || obj.telephone || obj.phone || '',
          email: obj.email || '',
          site: obj.site || obj.website || null,
          note: parseFloat(obj.note) || 0,
          nbAvis: parseInt(obj.avis || obj.reviews) || 0,
          painPoints: (obj['pain points'] || '').split('|').map(s => s.trim()).filter(Boolean),
          statut: obj.statut || 'nouveau'
        };
        state.leads.push(newLead);
        count++;
      }
      saveLeads();
      render();
      showToast(`${count} leads importés`);
    } catch (err) {
      showToast('Erreur d\'import : ' + err.message);
    }
  };
  reader.readAsText(file);
  e.target.value = '';
};

function parseCSVLine(line) {
  const result = [];
  let cur = '', inQuote = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      if (inQuote && line[i+1] === '"') { cur += '"'; i++; }
      else inQuote = !inQuote;
    } else if (c === ',' && !inQuote) {
      result.push(cur); cur = '';
    } else { cur += c; }
  }
  result.push(cur);
  return result;
}

// ============ GENERATEUR DE SITE DEMO ============
const DEMO_THEMES = {
  alimentation: { primary: '#d97706', accent: '#fef3c7', emoji: '🥖', tagline: 'Saveurs artisanales depuis toujours' },
  restauration: { primary: '#dc2626', accent: '#fee2e2', emoji: '🍽', tagline: 'L\'art de bien manger' },
  beaute:       { primary: '#db2777', accent: '#fce7f3', emoji: '💆', tagline: 'Votre beauté, notre passion' },
  artisan:      { primary: '#0369a1', accent: '#dbeafe', emoji: '🔧', tagline: 'Le savoir-faire qui fait la différence' },
  commerce:     { primary: '#7c3aed', accent: '#ede9fe', emoji: '🛍', tagline: 'Vos commerces de proximité' },
  vin:          { primary: '#7e22ce', accent: '#f3e8ff', emoji: '🍷', tagline: 'L\'excellence du terroir languedocien' },
  service:      { primary: '#0891b2', accent: '#cffafe', emoji: '⚙', tagline: 'Au service de votre satisfaction' },
  autre:        { primary: '#475569', accent: '#f1f5f9', emoji: '✨', tagline: 'Qualité et confiance' }
};

function openDemoSite(lead) {
  const theme = DEMO_THEMES[lead.categorie] || DEMO_THEMES.autre;
  const stars = '★'.repeat(Math.floor(lead.note || 0)) + '☆'.repeat(5 - Math.floor(lead.note || 0));
  const solutions = (lead.painPoints || []).map(p => {
    if (p.includes('site')) return '✓ Site web moderne et rapide';
    if (p.includes('réservation') || p.includes('RDV')) return '✓ Réservation en ligne 24/7';
    if (p.includes('Click') || p.includes('commande')) return '✓ Click & Collect intégré';
    if (p.includes('photo')) return '✓ Galerie photos professionnelle';
    if (p.includes('avis') || p.includes('horaires')) return '✓ Infos toujours à jour';
    return '✓ ' + p.charAt(0).toUpperCase() + p.slice(1);
  });
  if (solutions.length === 0) solutions.push('✓ Présence en ligne professionnelle', '✓ Plus de visibilité Google', '✓ Plus de clients');

  const html = `
<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${lead.nom}</title>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Inter:wght@400;600&display=swap" rel="stylesheet">
<style>
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: 'Inter', sans-serif; color: #1a1a1a; background: white; }
.hero { background: linear-gradient(135deg, ${theme.primary}, ${theme.primary}dd); color: white; padding: 80px 40px; text-align: center; }
.hero-emoji { font-size: 56px; margin-bottom: 12px; }
.hero h1 { font-family: 'Playfair Display', serif; font-size: 52px; margin-bottom: 12px; }
.hero p { font-size: 18px; opacity: 0.95; }
.hero .cta { display: inline-block; margin-top: 28px; background: white; color: ${theme.primary}; padding: 14px 32px; border-radius: 50px; font-weight: 600; text-decoration: none; box-shadow: 0 8px 24px rgba(0,0,0,0.2); }
.section { padding: 60px 40px; max-width: 1100px; margin: 0 auto; }
.section h2 { font-family: 'Playfair Display', serif; font-size: 36px; text-align: center; margin-bottom: 40px; color: ${theme.primary}; }
.solutions { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 24px; }
.solution { background: ${theme.accent}; padding: 28px; border-radius: 16px; }
.solution-text { font-size: 16px; font-weight: 600; }
.reviews { background: #f9fafb; padding: 60px 40px; text-align: center; }
.stars { font-size: 32px; color: #f59e0b; margin: 12px 0; }
.review-count { color: #6b7280; }
.contact { background: ${theme.primary}; color: white; padding: 60px 40px; text-align: center; }
.contact h2 { color: white; }
.contact-info { font-size: 16px; line-height: 2; margin-top: 20px; }
.btn-contact { display: inline-block; margin-top: 24px; background: white; color: ${theme.primary}; padding: 14px 32px; border-radius: 50px; font-weight: 600; text-decoration: none; }
footer { padding: 30px; text-align: center; background: #111; color: #888; font-size: 12px; }
</style></head><body>
<div class="hero">
  <div class="hero-emoji">${theme.emoji}</div>
  <h1>${lead.nom}</h1>
  <p>${theme.tagline}</p>
  <a href="#" class="cta">Découvrir →</a>
</div>
<div class="section">
  <h2>Pourquoi nous choisir ?</h2>
  <div class="solutions">
    ${solutions.map(s => `<div class="solution"><div class="solution-text">${s}</div></div>`).join('')}
  </div>
</div>
<div class="reviews">
  <h2 style="font-family: 'Playfair Display', serif; font-size: 32px; color: ${theme.primary};">Ils nous font confiance</h2>
  <div class="stars">${stars}</div>
  <div class="review-count">${lead.note}/5 — ${lead.nbAvis} avis Google</div>
</div>
<div class="contact">
  <h2>Nous trouver</h2>
  <div class="contact-info">
    📍 ${lead.adresse || 'Saint-Georges-d\'Orques'}<br>
    ${lead.telephone ? '📞 ' + lead.telephone + '<br>' : ''}
    🕐 Ouvert du mardi au samedi
  </div>
  <a href="#" class="btn-contact">Nous contacter</a>
</div>
<footer>© ${new Date().getFullYear()} ${lead.nom} — Site démo généré par ZAURAK</footer>
</body></html>`;

  // Affiche dans une modal avec un faux navigateur
  const overlay = document.createElement('div');
  overlay.className = 'modal';
  overlay.innerHTML = `
    <div class="demo-modal-content">
      <div class="demo-modal-bar">
        <div class="demo-dots"><span class="demo-dot r"></span><span class="demo-dot y"></span><span class="demo-dot g"></span></div>
        <div class="demo-url">www.${lead.nom.toLowerCase().replace(/[^a-z0-9]/g, '')}.fr</div>
        <button class="close-btn" style="position:static">×</button>
      </div>
      <iframe class="demo-frame" srcdoc='${html.replace(/'/g, "&apos;")}' style="border:none;width:100%;height:100%;background:white"></iframe>
    </div>
  `;
  document.body.appendChild(overlay);
  overlay.querySelector('.close-btn').onclick = () => overlay.remove();
  overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
}

// ============ FRESHNESS FILTER ============
document.querySelectorAll('.fresh-btn').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('.fresh-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.fresh = btn.dataset.fresh;
    render();
  };
});

// ============ BACKUP / RESTORE JSON ============
document.getElementById('backupBtn').onclick = () => {
  const data = JSON.stringify({ leads: state.leads, exportedAt: new Date().toISOString() }, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `zaurak-backup-${new Date().toISOString().slice(0,10)}.json`;
  a.click();
  showToast('Sauvegarde téléchargée');
};

document.getElementById('restoreBtn').onclick = () => document.getElementById('restoreFile').click();
document.getElementById('restoreFile').onchange = (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const data = JSON.parse(ev.target.result);
      if (!data.leads || !Array.isArray(data.leads)) throw new Error('Format invalide');
      if (confirm(`Restaurer ${data.leads.length} leads ? Cela remplacera les données actuelles.`)) {
        state.leads = data.leads;
        saveLeads();
        render();
        showToast(`${data.leads.length} leads restaurés`);
      }
    } catch (err) {
      showToast('Erreur : ' + err.message);
    }
  };
  reader.readAsText(file);
  e.target.value = '';
};

// Auto-set createdAt sur les leads existants qui n'en ont pas
state.leads.forEach(l => { if (!l.createdAt) l.createdAt = new Date().toISOString(); });
saveLeads();

// ============ STATS HEBDO ============
function showWeeklyStats() {
  const lastSeen = localStorage.getItem('zaurak_last_weekly');
  const now = new Date();
  const weekKey = `${now.getFullYear()}-W${Math.floor(now.getDate() / 7)}-${now.getMonth()}`;
  if (lastSeen === weekKey) return;

  const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7);
  let emailsSent = 0, replies = 0, newClients = 0, contacts = 0;
  state.leads.forEach(l => {
    (l.history || []).forEach(h => {
      if (new Date(h.date) > weekAgo) {
        if (h.text.includes('Email envoyé')) emailsSent++;
        if (h.text.includes('Réponse reçue')) replies++;
        if (h.text === 'Statut → client') newClients++;
        if (h.text === 'Statut → contacte') contacts++;
      }
    });
  });

  if (emailsSent === 0 && contacts === 0) { localStorage.setItem('zaurak_last_weekly', weekKey); return; }

  const overlay = document.createElement('div');
  overlay.className = 'modal';
  overlay.innerHTML = `
    <div class="modal-content" style="max-width:480px;text-align:center">
      <button class="close-btn">×</button>
      <h2>📊 Ta semaine</h2>
      <p class="modal-type">Récap des 7 derniers jours</p>
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:14px;margin:24px 0">
        <div class="stat-card"><div class="stat-label">Contacts</div><div class="stat-value">${contacts}</div></div>
        <div class="stat-card"><div class="stat-label">Emails envoyés</div><div class="stat-value">${emailsSent}</div></div>
        <div class="stat-card"><div class="stat-label">Réponses</div><div class="stat-value">${replies}</div></div>
        <div class="stat-card"><div class="stat-label">Nouveaux clients</div><div class="stat-value">${newClients}</div></div>
      </div>
      <p style="font-size:13px;color:var(--text-2)">${newClients > 0 ? '🎉 Belle semaine, continue !' : (emailsSent > 5 ? '💪 Bon volume d\'envois, ça va payer' : '🚀 Allez, on pousse cette semaine !')}</p>
    </div>
  `;
  document.body.appendChild(overlay);
  overlay.querySelector('.close-btn').onclick = () => overlay.remove();
  overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
  localStorage.setItem('zaurak_last_weekly', weekKey);
}

// Render initial
render();
setTimeout(showWeeklyStats, 800);
window.addEventListener('load', () => {
  initMap();
});
