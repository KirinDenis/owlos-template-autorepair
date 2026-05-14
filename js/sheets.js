/* ========================================
   AutoServis — Google Sheets Integration
   Replace SHEET_ID with your Google Sheets ID.
   The sheet must be published: File → Share → Publish to web.

   GDPR NOTE: When SHEET_ID is set to a real value, this script
   sends requests to docs.google.com (Google LLC, USA) on every
   page load. Before enabling, ensure your privacy policy discloses
   this transfer and obtain user consent if required in your
   jurisdiction (e.g. EU/EEA under GDPR, Slovak DPO guidelines).
   In demo state (SHEET_ID = 'YOUR_GOOGLE_SHEET_ID_HERE') no
   external requests are made.
   ======================================== */

const SHEETS_CONFIG = {
  SHEET_ID: 'YOUR_GOOGLE_SHEET_ID_HERE',
  SERVICES_SHEET: 'Sluzby',
  HOURS_SHEET: 'Hodiny',
  PROMO_SHEET: 'Akcie',
  CACHE_KEY: 'autoservis_sheets_cache',
  CACHE_TTL: 15 * 60 * 1000, // 15 minutes
};

/* ── Fallback data (shown when Sheets is unavailable) ── */
const FALLBACK = {
  services: [
    { nazov: 'Výmena oleja',          popis: 'Motorový olej + olejový filter',          cena_od: 35,  cena_do: 65,  ikona: 'oil',      zobrazit: true },
    { nazov: 'Pneuservis – prezutie', popis: 'Prezutie + vyváženie všetkých kolies',    cena_od: 20,  cena_do: 40,  ikona: 'tire',     zobrazit: true },
    { nazov: 'Výmena bŕzd',           popis: 'Brzdové platničky + kontrola kotoučov',   cena_od: 60,  cena_do: 130, ikona: 'brake',    zobrazit: true },
    { nazov: 'STK príprava',          popis: 'Kontrola a príprava na technickú kontrolu', cena_od: 25, cena_do: 25,  ikona: 'stk',      zobrazit: true },
    { nazov: 'Klimatizácia',          popis: 'Plnenie + dezinfekcia klimatizácie',       cena_od: 45,  cena_do: 80,  ikona: 'ac',       zobrazit: true },
    { nazov: 'Geometria kolies',      popis: 'Nastavenie odklonu a sbíhavosti',          cena_od: 40,  cena_do: 60,  ikona: 'geometry', zobrazit: true },
    { nazov: 'Diagnostika',           popis: 'Elektronická diagnostika chýb',            cena_od: 25,  cena_do: 25,  ikona: 'diag',     zobrazit: true },
    { nazov: 'Výmena batérie',        popis: 'Batéria + inštalácia',                     cena_od: 30,  cena_do: 50,  ikona: 'battery',  zobrazit: true },
    { nazov: 'Emisná kontrola',       popis: 'Príprava na emisnú kontrolu',              cena_od: 20,  cena_do: 20,  ikona: 'stk',      zobrazit: true },
  ],
  hours: [
    { den: 'Pondelok', otvorenie: '08:00', zatvorenie: '17:00', poznamka: '' },
    { den: 'Utorok',   otvorenie: '08:00', zatvorenie: '17:00', poznamka: '' },
    { den: 'Streda',   otvorenie: '08:00', zatvorenie: '17:00', poznamka: '' },
    { den: 'Štvrtok',  otvorenie: '08:00', zatvorenie: '17:00', poznamka: '' },
    { den: 'Piatok',   otvorenie: '08:00', zatvorenie: '16:00', poznamka: '' },
    { den: 'Sobota',   otvorenie: '08:00', zatvorenie: '12:00', poznamka: 'Len pneuservis' },
    { den: 'Nedeľa',   otvorenie: '',      zatvorenie: '',      poznamka: 'Zatvorené' },
  ],
  promo: [
    { nazov: 'Jarný pneuservis 2026', popis: 'Prezutie + vyváženie od 40 €. Rezervujte si termín včas!', platnost: '30.06.2026', aktivna: true },
  ],
};

/* ── SVG Icons map ── */
const ICONS = {
  oil: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a5 5 0 0 0-5 5c0 5 5 13 5 13s5-8 5-13a5 5 0 0 0-5-5z"/><circle cx="12" cy="7" r="1.5" fill="currentColor"/></svg>`,
  tire: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/></svg>`,
  brake: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2"/></svg>`,
  stk: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`,
  ac: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h20M12 2v20M4.93 4.93l14.14 14.14M19.07 4.93 4.93 19.07"/></svg>`,
  geometry: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M6 15V7l6-4 6 4v8"/></svg>`,
  diag: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
  battery: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="16" height="10" rx="2"/><path d="M22 11v2"/><path d="M7 11v2M11 9v6"/></svg>`,
  default: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
};

/* ── Fetch & parse gviz JSON ── */
async function fetchSheet(sheetName) {
  const url = `https://docs.google.com/spreadsheets/d/${SHEETS_CONFIG.SHEET_ID}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(sheetName)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const raw = await res.text();
  // Strip gviz wrapper: /*O_o*/google.visualization.Query.setResponse({...});
  const json = JSON.parse(raw.match(/google\.visualization\.Query\.setResponse\(([\s\S]*)\)/)[1]);
  if (json.status !== 'ok') throw new Error('Sheets error: ' + json.status);

  const cols = json.table.cols.map(c => c.label.toLowerCase());
  const rows = json.table.rows.map(row =>
    Object.fromEntries(cols.map((col, i) => [col, row.c[i] ? row.c[i].v : null]))
  );
  return rows;
}

/* ── Cache helpers ── */
function getCached() {
  try {
    const raw = sessionStorage.getItem(SHEETS_CONFIG.CACHE_KEY);
    if (!raw) return null;
    const { data, ts } = JSON.parse(raw);
    if (Date.now() - ts > SHEETS_CONFIG.CACHE_TTL) return null;
    return data;
  } catch { return null; }
}
function setCached(data) {
  try { sessionStorage.setItem(SHEETS_CONFIG.CACHE_KEY, JSON.stringify({ data, ts: Date.now() })); } catch {}
}

/* ── Load all sheets ── */
async function loadSheetsData() {
  if (SHEETS_CONFIG.SHEET_ID === 'YOUR_GOOGLE_SHEET_ID_HERE') return null;
  const cached = getCached();
  if (cached) return cached;
  try {
    const [services, hours, promo] = await Promise.all([
      fetchSheet(SHEETS_CONFIG.SERVICES_SHEET),
      fetchSheet(SHEETS_CONFIG.HOURS_SHEET),
      fetchSheet(SHEETS_CONFIG.PROMO_SHEET),
    ]);
    const data = { services, hours, promo };
    setCached(data);
    return data;
  } catch (e) {
    console.warn('Sheets fetch failed, using fallback:', e.message);
    return null;
  }
}

/* ── Normalise row from Sheets (lowercase keys) to match fallback shape ── */
function normaliseService(row) {
  return {
    nazov:    row.nazov    || row['názov']  || '',
    popis:    row.popis    || '',
    cena_od:  parseFloat(row.cena_od  || row['cena od']  || 0),
    cena_do:  parseFloat(row.cena_do  || row['cena do']  || 0),
    ikona:    (row.ikona   || 'default').toLowerCase(),
    zobrazit: String(row.zobrazit || 'true').toLowerCase() !== 'false',
  };
}
function normaliseHour(row) {
  return {
    den:         row.den         || '',
    otvorenie:   row.otvorenie   || '',
    zatvorenie:  row.zatvorenie  || '',
    poznamka:    row.poznamka    || '',
  };
}
function normalisePromo(row) {
  return {
    nazov:    row.nazov    || '',
    popis:    row.popis    || '',
    platnost: row.platnost || '',
    aktivna:  String(row.aktivna || 'true').toLowerCase() !== 'false',
  };
}

/* ── Render: service cards (homepage) ── */
function renderServiceCards(services, containerId) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const visible = services.filter(s => s.zobrazit).slice(0, 6);
  el.innerHTML = visible.map(s => {
    const icon = ICONS[s.ikona] || ICONS.default;
    const priceLabel = s.cena_do && s.cena_do !== s.cena_od
      ? `${s.cena_od} – ${s.cena_do} €`
      : `${s.cena_od} €`;
    return `<div class="service-card animate-on-scroll">
      <div class="service-icon">${icon}</div>
      <h3>${s.nazov}</h3>
      <p>${s.popis}</p>
      <div class="service-price">
        <span class="price-from">od</span>
        <span class="price-val">${s.cena_od}</span>
        <span class="price-unit">€</span>
      </div>
    </div>`;
  }).join('');
}

/* ── Render: full services table (sluzby.html) ── */
function renderServicesTable(services, containerId) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const visible = services.filter(s => s.zobrazit);
  el.innerHTML = `<div class="services-table-wrap">
    <table class="services-table">
      <thead><tr>
        <th class="td-icon"></th>
        <th>Služba</th>
        <th>Popis</th>
        <th>Cena</th>
      </tr></thead>
      <tbody>${visible.map(s => {
        const icon = ICONS[s.ikona] || ICONS.default;
        const priceLabel = s.cena_do && s.cena_do !== s.cena_od
          ? `od ${s.cena_od} – ${s.cena_do} €`
          : `${s.cena_od} €`;
        return `<tr>
          <td class="td-icon"><div class="td-icon-wrap">${icon}</div></td>
          <td class="td-service">${s.nazov}</td>
          <td class="td-desc">${s.popis}</td>
          <td class="td-price">${priceLabel}</td>
        </tr>`;
      }).join('')}</tbody>
    </table>
  </div>`;
}

/* ── Render: hours table ── */
function renderHours(hours, containerId) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const today = new Date().getDay(); // 0=Sun,1=Mon...
  const dayMap = { 'pondelok':1,'utorok':2,'streda':3,'štvrtok':4,'piatok':5,'sobota':6,'nedeľa':0 };
  el.innerHTML = `<table class="hours-table">${hours.map(h => {
    const dayIdx = dayMap[h.den.toLowerCase()] ?? -1;
    const isToday = dayIdx === today;
    const isClosed = !h.otvorenie;
    return `<tr${isToday ? ' class="today-row"' : ''}>
      <td class="day">${h.den}${isToday ? ' <strong>(dnes)</strong>' : ''}</td>
      <td class="${isClosed ? 'closed' : 'time'}">${isClosed ? (h.poznamka || 'Zatvorené') : `${h.otvorenie} – ${h.zatvorenie}`}</td>
      ${h.poznamka && !isClosed ? `<td class="note">${h.poznamka}</td>` : '<td></td>'}
    </tr>`;
  }).join('')}</table>`;
}

/* ── Render: promo banner ── */
function renderPromo(promos, containerId) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const active = promos.filter(p => p.aktivna)[0];
  if (!active) { el.style.display = 'none'; return; }
  el.querySelector('.promo-title')?.textContent && (el.querySelector('.promo-title').textContent = active.nazov);
  el.querySelector('.promo-desc')?.textContent && (el.querySelector('.promo-desc').textContent = active.popis);
  if (active.platnost && el.querySelector('.promo-validity')) {
    el.querySelector('.promo-validity').textContent = `Platí do: ${active.platnost}`;
  }
}

/* ── Skeleton ── */
function showSkeleton(containerId, count = 6) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = Array.from({length: count}, () => `<div class="skeleton-card">
    <div class="skel skel-icon"></div>
    <div class="skel skel-title"></div>
    <div class="skel skel-text"></div>
    <div class="skel skel-text2"></div>
    <div class="skel skel-price"></div>
  </div>`).join('');
}

/* ── Init ── */
async function sheetsInit() {
  const isIndex  = !!document.getElementById('services-cards');
  const isSluzby = !!document.getElementById('services-table');

  // Show skeleton
  if (isIndex)  showSkeleton('services-cards', 6);

  // Load data
  const data = await loadSheetsData();
  const services = data?.services?.map(normaliseService) ?? FALLBACK.services;
  const hours    = data?.hours?.map(normaliseHour)       ?? FALLBACK.hours;
  const promos   = data?.promo?.map(normalisePromo)      ?? FALLBACK.promo;

  // Render
  if (isIndex) {
    renderServiceCards(services, 'services-cards');
    renderHours(hours, 'hours-table');
    renderPromo(promos, 'promo-banner');
  }
  if (isSluzby) {
    renderServicesTable(services, 'services-table');
    renderHours(hours, 'hours-table-sluzby');
  }
  // Kontakt page hours
  if (document.getElementById('hours-table-kontakt')) {
    renderHours(hours, 'hours-table-kontakt');
  }

  // Re-trigger scroll animations on newly rendered cards
  document.querySelectorAll('.animate-on-scroll:not(.fade-in-up)').forEach(el => {
    if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('fade-in-up');
  });
}

document.addEventListener('DOMContentLoaded', sheetsInit);
