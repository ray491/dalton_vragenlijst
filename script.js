// ── SlimDalton Core Script ──

const VAKKEN = [
  'Nederlands', 'Engels', 'Duits', 'Frans',
  'Wiskunde', 'Natuurkunde', 'Scheikunde', 'Biologie',
  'Aardrijkskunde', 'Geschiedenis', 'Economie', 'Bedrijfseconomie',
  'Informatica', 'Kunst & tekenen', 'Muziek', 'Lichamelijke opvoeding'
];

const VAK_ICONS = {
  'Nederlands': 'ti-book',
  'Engels': 'ti-language',
  'Duits': 'ti-language',
  'Frans': 'ti-language',
  'Wiskunde': 'ti-math-function',
  'Natuurkunde': 'ti-atom',
  'Scheikunde': 'ti-flask',
  'Biologie': 'ti-dna',
  'Aardrijkskunde': 'ti-world',
  'Geschiedenis': 'ti-building-castle',
  'Economie': 'ti-chart-line',
  'Bedrijfseconomie': 'ti-report-money',
  'Informatica': 'ti-device-laptop',
  'Kunst & tekenen': 'ti-palette',
  'Muziek': 'ti-music',
  'Lichamelijke opvoeding': 'ti-run',
};

const DAGEN = [
  { long: 'Maandag',   short: 'Ma', id: 'ma' },
  { long: 'Dinsdag',   short: 'Di', id: 'di' },
  { long: 'Woensdag',  short: 'Wo', id: 'wo' },
  { long: 'Donderdag', short: 'Do', id: 'do' },
  { long: 'Vrijdag',   short: 'Vr', id: 'vr' },
];

// Active Dalton Days (Default: all 5 weekdays)
let selectedDays = ['Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag'];

// ── Dalton Planning Algorithm ────────────────────────────────────────────────
// Scores: Toets = 10, Voorkeur = 5, Huiswerk = 3
// Spreading: Avoid identical subject on consecutive Dalton days where possible
// Prioritizes high-stake subjects early and evenly in the selected Dalton days
function maakPlanning(huiswerk, toetsen, voorkeur, chosenDays) {
  const scores = {};
  
  toetsen.forEach(v  => { scores[v] = (scores[v] || 0) + 10; });
  voorkeur.forEach(v => { scores[v] = (scores[v] || 0) + 5;  });
  huiswerk.forEach(v => { scores[v] = (scores[v] || 0) + 3;  });

  const uniqueSorted = Object.entries(scores)
    .filter(([, s]) => s > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([v]) => v);

  // Filter chronological days by user selection
  const activeDagen = chosenDays && chosenDays.length > 0
    ? DAGEN.filter(dag => chosenDays.includes(dag.long))
    : DAGEN;

  const planning = [];
  const ingepland = {};
  let pool = [...uniqueSorted];
  let vorigeVak = null;

  for (let i = 0; i < activeDagen.length; i++) {
    // If pool is empty, re-fill with candidates prioritized by score (max 2 sessions per subject)
    if (pool.length === 0) {
      const repeatable = uniqueSorted.filter(v => (ingepland[v] || 0) < 2);
      if (repeatable.length > 0) {
        pool = [...repeatable];
      }
    }

    if (pool.length === 0) {
      planning.push({
        dag: activeDagen[i],
        vak: 'Vrije studie',
        type: 'vrij',
        tip: 'Zelfstandig werken, achterstand wegwerken of herhalen.'
      });
      vorigeVak = 'Vrije studie';
      continue;
    }

    let candidateIndex = pool.findIndex(v => v !== vorigeVak);

    // If the only candidate left equals previous day's subject, insert free study for spacing
    if (candidateIndex === -1 && pool.length === 1 && uniqueSorted.length === 1 && (activeDagen.length - i) > 1 && (ingepland[pool[0]] || 0) < 2) {
      planning.push({
        dag: activeDagen[i],
        vak: 'Vrije studie',
        type: 'vrij',
        tip: 'Tussentijdse rust of zelfstandig huiswerk herhalen.'
      });
      vorigeVak = 'Vrije studie';
      continue;
    }

    if (candidateIndex === -1) candidateIndex = 0;

    const gekozen = pool.splice(candidateIndex, 1)[0];

    let type = 'huiswerk';
    let tip = 'Huiswerkopgaven maken en antwoorden controleren.';

    if (toetsen.includes(gekozen)) {
      type = 'toets';
      tip = 'Samenvatting doornemen, formules oefenen en vragen stellen.';
    } else if (voorkeur.includes(gekozen)) {
      type = 'voorkeur';
      tip = 'Verdiepende stof behandelen of extra uitleg vragen.';
    }

    planning.push({
      dag: activeDagen[i],
      vak: gekozen,
      type,
      tip
    });

    ingepland[gekozen] = (ingepland[gekozen] || 0) + 1;
    vorigeVak = gekozen;
  }

  return planning;
}

// ── UI Helpers: Pill Builders & Group Counters ──────────────────────────────
function makePills(containerId, countId) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = '';

  VAKKEN.forEach(vak => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pill';
    btn.dataset.value = vak;
    btn.setAttribute('role', 'checkbox');
    btn.setAttribute('aria-checked', 'false');

    btn.innerHTML = `
      <i class="ti ${VAK_ICONS[vak]} pill-icon" aria-hidden="true"></i>
      <span>${vak}</span>
    `;

    btn.onclick = () => {
      btn.classList.toggle('selected');
      const isSelected = btn.classList.contains('selected');
      btn.setAttribute('aria-checked', isSelected ? 'true' : 'false');
      updateGroupCounter(containerId, countId);
      
      // Auto dismiss empty warning if user selects something
      if (containerId === 'pills-huiswerk' || containerId === 'pills-toets') {
        const hwCount = getSelected('pills-huiswerk').length;
        const toetsCount = getSelected('pills-toets').length;
        if (hwCount > 0 || toetsCount > 0) {
          const hint = document.getElementById('empty-hw-hint');
          if (hint) hint.classList.remove('show');
        }
      }
    };

    el.appendChild(btn);
  });

  updateGroupCounter(containerId, countId);
}

function updateGroupCounter(containerId, countId) {
  const count = document.querySelectorAll(`#${containerId} .pill.selected`).length;
  const countEl = document.getElementById(countId);
  if (countEl) {
    countEl.textContent = `${count} ${count === 1 ? 'vak' : 'vakken'} geselecteerd`;
  }
}

function clearGroup(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.querySelectorAll('.pill.selected').forEach(pill => {
    pill.classList.remove('selected');
    pill.setAttribute('aria-checked', 'false');
  });

  if (containerId === 'pills-toets') updateGroupCounter('pills-toets', 'count-toets');
  if (containerId === 'pills-huiswerk') updateGroupCounter('pills-huiswerk', 'count-huiswerk');
  if (containerId === 'pills-voorkeur') updateGroupCounter('pills-voorkeur', 'count-voorkeur');
}

function getSelected(containerId) {
  return [...document.querySelectorAll(`#${containerId} .pill.selected`)].map(b => b.dataset.value);
}

// ── Dalton Days Picker & Presets ───────────────────────────────────────────
function createDaySelection() {
  const container = document.getElementById('days-grid');
  if (!container) return;
  container.innerHTML = '';

  DAGEN.forEach(dag => {
    const isSelected = selectedDays.includes(dag.long);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `day-card ${isSelected ? 'selected' : ''}`;
    card.dataset.day = dag.long;
    card.setAttribute('role', 'checkbox');
    card.setAttribute('aria-checked', isSelected ? 'true' : 'false');
    card.setAttribute('aria-label', `${dag.long} als daltondag`);

    card.innerHTML = `
      <span class="day-badge-short">${dag.short}</span>
      <span class="day-badge-full">${dag.long}</span>
      <span class="day-check-icon">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      </span>
    `;

    card.addEventListener('click', () => {
      card.classList.toggle('selected');
      const nowSelected = card.classList.contains('selected');
      card.setAttribute('aria-checked', nowSelected ? 'true' : 'false');

      if (nowSelected) {
        if (!selectedDays.includes(dag.long)) selectedDays.push(dag.long);
      } else {
        selectedDays = selectedDays.filter(d => d !== dag.long);
      }

      updateDayCountChip();
      updatePresetButtonsState();
    });

    container.appendChild(card);
  });

  updateDayCountChip();
}

function updateDayCountChip() {
  const chip = document.getElementById('days-count-chip');
  if (chip) {
    const count = selectedDays.length;
    chip.textContent = `${count} ${count === 1 ? 'dag' : 'dagen'} geselecteerd`;
  }
}

function setDayPreset(preset) {
  if (preset === 'all') {
    selectedDays = ['Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag'];
  } else if (preset === 'mwf') {
    selectedDays = ['Maandag', 'Woensdag', 'Vrijdag'];
  } else if (preset === 'tt') {
    selectedDays = ['Dinsdag', 'Donderdag'];
  }

  // Update card visuals
  document.querySelectorAll('.day-card').forEach(card => {
    const day = card.dataset.day;
    const isSelected = selectedDays.includes(day);
    card.classList.toggle('selected', isSelected);
    card.setAttribute('aria-checked', isSelected ? 'true' : 'false');
  });

  updateDayCountChip();
  updatePresetButtonsState();
}

function updatePresetButtonsState() {
  const isAll = selectedDays.length === 5;
  const isMWF = selectedDays.length === 3 && selectedDays.includes('Maandag') && selectedDays.includes('Woensdag') && selectedDays.includes('Vrijdag');
  const isTT = selectedDays.length === 2 && selectedDays.includes('Dinsdag') && selectedDays.includes('Donderdag');

  const presetBtns = document.querySelectorAll('.preset-btn');
  if (presetBtns.length >= 3) {
    presetBtns[0].classList.toggle('active', isAll);
    presetBtns[1].classList.toggle('active', isMWF);
    presetBtns[2].classList.toggle('active', isTT);
  }
}

// ── Form Submission & Schedule Rendering ────────────────────────────────────
let currentPlanning = [];

let isGenerating = false;

function submitForm() {
  if (isGenerating) return;
  const anySelected = ['pills-huiswerk', 'pills-toets', 'pills-voorkeur']
    .some(id => getSelected(id).length > 0);
  if (!anySelected) { buildPlanning(); return; }

  const btn = document.getElementById('btn-generate');
  const label = btn.querySelector('.btn-label');
  isGenerating = true;
  btn.classList.add('is-loading');
  btn.disabled = true;
  label.textContent = 'Planning maken';
  setTimeout(() => {
    btn.classList.remove('is-loading');
    btn.disabled = false;
    label.textContent = 'Planning genereren';
    isGenerating = false;
    buildPlanning();
  }, 1000);
}

function buildPlanning() {
  const hw = getSelected('pills-huiswerk');
  const toets = getSelected('pills-toets');
  const vk = getSelected('pills-voorkeur');

  const emptyHint = document.getElementById('empty-hw-hint');

  // If no subjects at all are selected, highlight warning
  if (hw.length === 0 && toets.length === 0 && vk.length === 0) {
    if (emptyHint) {
      emptyHint.classList.add('show');
      smoothScrollTo(emptyHint, 'center');
    }
    return;
  } else {
    if (emptyHint) emptyHint.classList.remove('show');
  }

  // Ensure at least 1 day is selected (default to all if empty)
  if (selectedDays.length === 0) {
    selectedDays = ['Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag'];
    setDayPreset('all');
  }

  // Generate schedule
  currentPlanning = maakPlanning(hw, toets, vk, selectedDays);
  applyTestTips(currentPlanning);

  // Update Quick Stats
  const statDays = document.getElementById('stat-days-count');
  const statTests = document.getElementById('stat-tests-count');
  const statHw = document.getElementById('stat-hw-count');
  if (statDays) statDays.textContent = selectedDays.length;
  if (statTests) statTests.textContent = toets.length;
  if (statHw) statHw.textContent = hw.length;

  // Render Selection Summary Tags
  renderSummaryTags('res-dagen', selectedDays, 'tag-day');
  renderSummaryTags('res-toets', toets, 'tag-toets');
  renderSummaryTags('res-huiswerk', hw, 'tag-hw');
  renderSummaryTags('res-voorkeur', vk, 'tag-vk');

  // Render Planning Timeline
  const grid = document.getElementById('planning-grid');
  if (grid) {
    grid.innerHTML = '';

    currentPlanning.forEach((item, index) => {
      const row = document.createElement('div');
      row.className = 'planning-item';
      row.setAttribute('role', 'listitem');

      const typeIcons = {
        toets: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>',
        voorkeur: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.5 2.3a.5.5 0 0 1 1 0l2.3 5 5.4.6a.5.5 0 0 1 .3.9l-4 3.7 1.1 5.4a.5.5 0 0 1-.7.5L12 15.7l-4.8 2.7a.5.5 0 0 1-.7-.5l1.1-5.4-4-3.7a.5.5 0 0 1 .3-.9l5.4-.6Z"/></svg>',
        huiswerk: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.2 5.8a2.1 2.1 0 0 0-3-3L3 18l-1 4 4-1Z"/><path d="m15 5 4 4"/></svg>',
        vrij: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/></svg>',
      };
      const typeNames = { toets: 'Toets', voorkeur: 'Focusvak', huiswerk: 'Huiswerk', vrij: 'Vrije studie' };
      const typeLabels = Object.fromEntries(Object.keys(typeNames).map(k => [k, `${typeIcons[k]}<span>${typeNames[k]}</span>`]));

      row.innerHTML = `
        <div class="plan-day-pill">
          <span class="plan-day-short">${item.dag.short}</span>
          <span class="plan-day-full">${item.dag.long.substring(0, 3)}</span>
        </div>
        <div class="plan-info">
          <div class="plan-title-wrap">
            <span class="plan-subject ${item.vak === 'Vrije studie' ? 'vrij' : ''}">${item.vak}</span>
          </div>
          <p class="plan-tip">${item.tip}</p>
        </div>
        <div class="plan-type-badge ${item.type}">
          ${typeLabels[item.type] || item.type}
        </div>
      `;

      grid.appendChild(row);
    });
  }

  // Reveal results with smooth animation
  const result = document.getElementById('result');
  if (result) {
    result.style.display = 'block';
    animateResult(result);
    smoothScrollTo(result, 'start');
  }
}

function renderSummaryTags(containerId, items, tagClass) {
  const el = document.getElementById(containerId);
  if (!el) return;

  if (items && items.length > 0) {
    el.innerHTML = items.map(item => `<span class="tag-badge ${tagClass}">${item}</span>`).join('');
  } else {
    el.innerHTML = '<span class="tag-badge tag-none">Geen opgegeven</span>';
  }
}

function resetForm() {
  document.querySelectorAll('.pill.selected').forEach(pill => {
    pill.classList.remove('selected');
    pill.setAttribute('aria-checked', 'false');
  });

  updateGroupCounter('pills-toets', 'count-toets');
  updateGroupCounter('pills-huiswerk', 'count-huiswerk');
  updateGroupCounter('pills-voorkeur', 'count-voorkeur');

  // Reset days to default all 5 weekdays
  setDayPreset('all');

  const emptyHint = document.getElementById('empty-hw-hint');
  if (emptyHint) emptyHint.classList.remove('show');

  const result = document.getElementById('result');
  if (result) result.style.display = 'none';

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ── Clipboard & Sharing ─────────────────────────────────────────────────────
function copyPlanningToClipboard() {
  if (!currentPlanning || currentPlanning.length === 0) return;

  let text = 'Mijn Daltonplanning voor deze week:\n';
  const typeIcons = { toets: 'Toets', voorkeur: 'Focusvak', huiswerk: 'Huiswerk', vrij: 'Vrije studie' };

  currentPlanning.forEach(item => {
    text += `• ${item.dag.long}: ${item.vak} [${typeIcons[item.type] || item.type}]\n`;
  });

  text += '\nGegenereerd met SlimDalton';

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast('Planning gekopieerd');
    }).catch(() => {
      fallbackCopyText(text);
    });
  } else {
    fallbackCopyText(text);
  }
}

function fallbackCopyText(text) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand('copy');
    showToast('Planning gekopieerd');
  } catch (err) {
    alert('Kopiëren is niet gelukt. Selecteer de tekst handmatig.');
  }
  document.body.removeChild(textarea);
}

// ── Calendar export (.ics) ───────────────────────────────────────────────────
function addToCalendar() {
  if (!currentPlanning || currentPlanning.length === 0) return;

  const names = { toets: 'Toetsvoorbereiding', voorkeur: 'Focusvak', huiswerk: 'Huiswerk', vrij: 'Vrije studie' };
  const pad = n => String(n).padStart(2, '0');
  const fmt = d => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
  const esc = t => String(t).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

  // Monday of the coming school week (this week on weekdays, next week on weekends)
  const today = new Date();
  const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const dow = (today.getDay() + 6) % 7;
  monday.setDate(monday.getDate() - dow + (dow > 4 ? 7 : 0));
  const dayIndex = { Maandag: 0, Dinsdag: 1, Woensdag: 2, Donderdag: 3, Vrijdag: 4 };

  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SlimDalton//NL', 'CALSCALE:GREGORIAN'];

  currentPlanning.forEach((item, i) => {
    const start = new Date(monday);
    start.setDate(monday.getDate() + (dayIndex[item.dag.long] ?? 0));
    const end = new Date(start);
    end.setDate(start.getDate() + 1);
    lines.push(
      'BEGIN:VEVENT',
      `UID:slimdalton-${fmt(start)}-${i}@slimdalton`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${fmt(start)}`,
      `DTEND;VALUE=DATE:${fmt(end)}`,
      `SUMMARY:${esc(`Dalton: ${item.vak}`)}`,
      `DESCRIPTION:${esc(`${names[item.type] || item.type}. ${item.tip}`)}`,
      'END:VEVENT'
    );
  });
  lines.push('END:VCALENDAR');

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'daltonplanning.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('Agenda-bestand gedownload');
}

function showToast(message) {
  const toast = document.getElementById('toast');
  const toastText = document.getElementById('toast-text');
  if (!toast) return;

  if (toastText) toastText.textContent = message;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 2600);
}

// ── GSAP Animations ──────────────────────────────────────────────────────────
const EASE = 'power3.out';
let smoother = null;
if (window.gsap && window.ScrollSmoother) gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText);
const motionOk = () => window.gsap && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function smoothScrollTo(el, align = 'start') {
  if (!el) return;
  if (!smoother) {
    el.scrollIntoView({ block: align });
    return;
  }
  ScrollTrigger.refresh();
  smoother.scrollTo(el, true, align === 'center' ? 'center center' : 'top 96px');
}

function initSmoothScroll() {
  if (!motionOk() || !window.ScrollSmoother) return;
  smoother = ScrollSmoother.create({ smooth: 1, effects: false, smoothTouch: 0 });
}

function animateIntro() {
  if (!motionOk()) return;
  const hero = document.querySelector('.hero-section');
  const title = document.querySelector('.hero-title');
  const lead = document.querySelector('.hero-description');
  const rest = '#dalton-form > .apple-card, .action-bar';

  const cols = document.querySelector('.grid-cols');
  const fillCols = () => { cols.innerHTML = '<span></span>'.repeat(Math.ceil(window.innerWidth / 80) + 2); };
  fillCols();
  window.addEventListener('resize', () => { const t = gsap.getProperty('.grid-cols span', 'scaleY'); fillCols(); gsap.set('.grid-cols span', { scaleY: t }); });
  gsap.set('.grid-cols span', { scaleY: 0 });
  gsap.set('.grid-rows', { clipPath: 'inset(0 0 100% 0)' });
  gsap.set(hero, { opacity: 0 });
  gsap.set('.app-nav', { yPercent: -100 });
  gsap.set([lead, rest], { opacity: 0, y: 16 });
  gsap.set(title, { visibility: 'hidden' });

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.to('.grid-cols span', { scaleY: 1, duration: 1, stagger: { each: 0.02, from: 'center' }, ease: 'power2.inOut' })
    .to('.grid-rows', { clipPath: 'inset(0 0 0% 0)', duration: 1.2, ease: 'power2.inOut' }, 0)
    .to('.app-nav', { yPercent: 0, duration: 0.6 }, 0.3)
    .to(hero, { opacity: 1, duration: 0.5 }, 0.6);

  const reveal = () => {
    gsap.set(title, { visibility: 'visible' });
    const split = SplitText.create(title, { type: 'lines', mask: 'lines' });
    tl.from(split.lines, { yPercent: 110, duration: 0.9, stagger: 0.12 }, 0.8)
      .to(lead, { opacity: 1, y: 0, duration: 0.6 }, 1.5)
      .to(rest, { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, clearProps: 'all' }, 1.7);
  };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(reveal);
}

function animateResult(result) {
  if (!motionOk()) return;
  gsap.from(result.querySelectorAll('.planning-item'), {
    opacity: 0, y: 8, duration: 0.35, ease: EASE, stagger: 0.05, clearProps: 'all'
  });
  result.querySelectorAll('.stat-num').forEach(el => {
    const target = parseInt(el.textContent, 10) || 0;
    const counter = { n: 0 };
    gsap.to(counter, {
      n: target, duration: 0.6, ease: EASE,
      onUpdate: () => { el.textContent = Math.round(counter.n); }
    });
  });
}

// ── Somtoday login & automatic planning ──────────────────────────────────────
let currentMode = null;
let somtodayTests = [];

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function mapVakNaam(raw) {
  const s = String(raw || '').toLowerCase();
  const rules = [
    [/bedrijfseconomie/, 'Bedrijfseconomie'],
    [/economie/, 'Economie'],
    [/nederlands/, 'Nederlands'],
    [/engels/, 'Engels'],
    [/duits/, 'Duits'],
    [/frans/, 'Frans'],
    [/wiskunde/, 'Wiskunde'],
    [/natuurkunde/, 'Natuurkunde'],
    [/scheikunde/, 'Scheikunde'],
    [/biologie/, 'Biologie'],
    [/aardrijkskunde/, 'Aardrijkskunde'],
    [/geschiedenis/, 'Geschiedenis'],
    [/informatica/, 'Informatica'],
    [/kunst|tekenen|beeldende/, 'Kunst & tekenen'],
    [/muziek/, 'Muziek'],
    [/lichamelijke|bewegingsonderwijs|\blo\b/, 'Lichamelijke opvoeding'],
  ];
  for (const [re, vak] of rules) {
    if (re.test(s)) return vak;
  }
  return String(raw || '').trim() || 'Overig';
}

function countIdFor(containerId) {
  if (containerId === 'pills-toets') return 'count-toets';
  if (containerId === 'pills-huiswerk') return 'count-huiswerk';
  return 'count-voorkeur';
}

function ensurePill(containerId, vak) {
  if (!VAKKEN.includes(vak)) {
    VAKKEN.push(vak);
    if (!VAK_ICONS[vak]) VAK_ICONS[vak] = 'ti-book';
    const selected = getSelected(containerId);
    makePills(containerId, countIdFor(containerId));
    selected.forEach(v => {
      const btn = document.querySelector(`#${containerId} .pill[data-value="${CSS.escape(v)}"]`);
      if (btn) {
        btn.classList.add('selected');
        btn.setAttribute('aria-checked', 'true');
      }
    });
    updateGroupCounter(containerId, countIdFor(containerId));
  }
  return document.querySelector(`#${containerId} .pill[data-value="${CSS.escape(vak)}"]`);
}

function selectPill(containerId, vak) {
  const btn = ensurePill(containerId, vak);
  if (!btn) return;
  btn.classList.add('selected');
  btn.setAttribute('aria-checked', 'true');
  updateGroupCounter(containerId, countIdFor(containerId));
}

function formatTestDate(iso) {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso || '';
  return d.toLocaleDateString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short' });
}

function applyTestTips(planning) {
  if (!somtodayTests || somtodayTests.length === 0) return;
  planning.forEach(item => {
    if (item.type !== 'toets') return;
    const tests = somtodayTests
      .filter(t => t.datum && mapVakNaam(t.vak) === item.vak)
      .sort((a, b) => String(a.datum).localeCompare(String(b.datum)));
    if (tests.length === 0) return;
    const next = tests[0];
    const dateLabel = formatTestDate(next.datum);
    const topic = next.onderwerp && next.onderwerp.toLowerCase() !== item.vak.toLowerCase()
      ? `: ${next.onderwerp}` : '';
    item.tip = `Toets${topic}${dateLabel ? ` — ${dateLabel}` : ''}. Bereid je voor met samenvatten en oefenen.`;
  });
}

function selectMode(mode) {
  currentMode = mode;
  document.querySelectorAll('.mode-option').forEach(btn => {
    const active = btn.dataset.mode === mode;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
  const manualForm = document.getElementById('dalton-form');
  const stPanel = document.getElementById('somtoday-panel');
  if (manualForm) manualForm.hidden = mode !== 'manual';
  if (stPanel) stPanel.hidden = mode !== 'somtoday';
  if (mode === 'manual') {
    smoothScrollTo(manualForm, 'start');
  } else {
    smoothScrollTo(stPanel, 'start');
  }
}

let ssoLogin = null;

async function somtodaySsoStart() {
  const btn = document.getElementById('st-sso-start');
  if (btn) {
    btn.classList.add('is-loading');
    btn.disabled = true;
  }
  setSomtodayStatus('Somtoday-login openen…');
  try {
    const res = await fetch('/api/somtoday/sso/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      setSomtodayStatus(data.error || 'De Somtoday-login openen is niet gelukt.', true);
      return;
    }
    ssoLogin = { id: data.id, url: data.url };
    const link = document.getElementById('st-sso-open');
    if (link) {
      link.href = data.url;
      link.hidden = false;
    }
    let opened = null;
    try { opened = window.open(data.url, '_blank', 'noopener'); } catch { opened = null; }
    setSomtodayStatus(
      opened
        ? 'Log in op het nieuwe tabblad. Kopieer daarna de link die begint met somtoday:// en plak die hieronder.'
        : 'Klik op de link hierboven om de Somtoday-login te openen. Kopieer daarna de link die begint met somtoday:// en plak die hieronder.',
      false
    );
  } catch {
    setSomtodayStatus('De server is niet bereikbaar. Draai de app met npm run dev.', true);
  } finally {
    if (btn) {
      btn.classList.remove('is-loading');
      btn.disabled = false;
    }
  }
}

async function somtodaySsoComplete() {
  const input = document.getElementById('st-sso-callback');
  const btn = document.getElementById('st-sso-complete');
  const callback = input?.value.trim() || '';
  if (!ssoLogin) {
    setSomtodayStatus('Klik eerst op "Naar Somtoday-login" en log in.', true);
    return;
  }
  if (!callback) {
    setSomtodayStatus('Plak eerst de link die begint met somtoday:// (of alleen de code).', true);
    return;
  }
  const label = btn?.querySelector('.btn-label');
  if (btn) {
    btn.classList.add('is-loading');
    btn.disabled = true;
  }
  if (label) label.textContent = 'Inloggen';
  setSomtodayStatus('Je login controleren bij Somtoday…');
  try {
    const res = await fetch('/api/somtoday/sso/complete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: ssoLogin.id, callback }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      setSomtodayStatus(data.error || 'Inloggen is niet gelukt.', true);
      return;
    }
    if (input) input.value = '';
    ssoLogin = null;
    const link = document.getElementById('st-sso-open');
    if (link) link.hidden = true;
    applySomtodayLogin(data, true);
  } catch {
    setSomtodayStatus('De server is niet bereikbaar. Draai de app met npm run dev.', true);
  } finally {
    if (btn) {
      btn.classList.remove('is-loading');
      btn.disabled = false;
    }
    if (label) label.textContent = 'Maak mijn planning';
  }
}

function initSomtoday() {
  fetch('/api/somtoday/session')
    .then(r => r.json())
    .then(data => {
      if (data && data.loggedIn) {
        currentMode = 'somtoday';
        document.querySelectorAll('.mode-option').forEach(btn => {
          const active = btn.dataset.mode === 'somtoday';
          btn.classList.toggle('active', active);
          btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        const stPanel = document.getElementById('somtoday-panel');
        if (stPanel) stPanel.hidden = false;
        applySomtodayLogin(data, false);
      }
    })
    .catch(() => {});
}

function setSomtodayStatus(text, isError) {
  const el = document.getElementById('st-status');
  if (!el) return;
  el.textContent = text || '';
  el.classList.toggle('error', !!isError);
  el.classList.toggle('success', !!text && !isError);
}

function applySomtodayLogin(data, autoPlan) {
  somtodayTests = Array.isArray(data.tests) ? data.tests : [];
  const who = data.naam || '';
  let msg = who ? `Ingelogd als ${who}.` : 'Je bent ingelogd.';
  if (data.warning) msg += ` ${data.warning}`;
  setSomtodayStatus(msg, false);
  renderSomtodayTests();

  if (!autoPlan) return;

  // Auto-select the subjects that have upcoming tests.
  clearGroup('pills-toets');
  const subjects = [];
  somtodayTests.forEach(t => {
    const vak = mapVakNaam(t.vak);
    if (!subjects.includes(vak)) subjects.push(vak);
  });
  subjects.forEach(vak => selectPill('pills-toets', vak));

  const manualForm = document.getElementById('dalton-form');
  if (manualForm) manualForm.hidden = false;

  if (subjects.length > 0) {
    buildPlanning();
  } else {
    setSomtodayStatus(`Ingelogd${who ? ` als ${who}` : ''}, maar er zijn geen komende toetsen gevonden. Kies hieronder zelf je vakken.`, false);
    smoothScrollTo(manualForm, 'start');
  }
}

function renderSomtodayTests() {
  const section = document.getElementById('st-tests-section');
  const list = document.getElementById('st-tests-list');
  if (!section || !list) return;
  section.hidden = false;
  list.innerHTML = '';

  if (somtodayTests.length === 0) {
    list.innerHTML = '<p class="tests-empty">Geen komende toetsen gevonden in Somtoday.</p>';
    return;
  }

  somtodayTests.forEach(test => {
    const row = document.createElement('div');
    row.className = 'test-row';
    const dateLabel = test.datum ? formatTestDate(test.datum) : '';
    const timeLabel = test.begin && String(test.begin).length >= 16
      ? String(test.begin).slice(11, 16) : '';
    const subject = mapVakNaam(test.vak);
    const topic = test.onderwerp && test.onderwerp.toLowerCase() !== String(test.vak || '').toLowerCase()
      ? test.onderwerp : '';
    row.innerHTML = `
      <span class="test-date">${escapeHtml(dateLabel)}${timeLabel ? `<small>${escapeHtml(timeLabel)}</small>` : ''}</span>
      <span class="test-info">
        <span class="test-vak">${escapeHtml(subject)}</span>
        ${topic ? `<span class="test-topic">${escapeHtml(topic)}</span>` : ''}
      </span>
      <span class="test-soort">${escapeHtml(test.soort || 'Toets')}</span>
    `;
    list.appendChild(row);
  });
}

async function somtodayLogout() {
  try {
    await fetch('/api/somtoday/logout', { method: 'POST' });
  } catch { /* ignore */ }
  somtodayTests = [];
  const section = document.getElementById('st-tests-section');
  if (section) section.hidden = true;
  const list = document.getElementById('st-tests-list');
  if (list) list.innerHTML = '';
  setSomtodayStatus('Je bent uitgelogd.', false);
  const result = document.getElementById('result');
  if (result) result.style.display = 'none';
  showToast('Uitgelogd');
}

// ── App Initialization ───────────────────────────────────────────────────────
function init() {
  createDaySelection();
  initSmoothScroll();
  animateIntro();
  makePills('pills-toets', 'count-toets');
  makePills('pills-huiswerk', 'count-huiswerk');
  makePills('pills-voorkeur', 'count-voorkeur');
  initSomtoday();
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}

// Export for module/test environments if present
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { VAKKEN, DAGEN, maakPlanning };
}

