// ---------- app wiring ----------
import {
  seedState, loadState, saveState, uid, nowISO, todayISO, fmtDate, escapeHtml, toast, markSaving,
  memberById, deptById, visibleTasks, can, DEPT_COLORS, STATUSES, STATUS_LABEL, AVAILABILITY, LEAD_STAGES,
  STORAGE_KEY
} from './state.js';
import {
  renderBoard, renderToday, renderTeam, renderLeads, renderSettings, renderClient,
  renderRevenue, memberPanel, deptPanel, taskPanel
} from './views.js';
import { modal, memberForm, deptForm, taskForm, handoffForm, leadForm, revenueForm, shareLinkModal } from './modals.js';
import { Office3D, webglAvailable } from '../office3d.js?v=175';

let state = null;
let office = null;
let currentView = 'office';

const els = {};

function $(id) { return document.getElementById(id); }

/* ---------------- boot ---------------- */
async function boot() {
  els.board = $('board'); els.boardScope = $('boardScope'); els.btnNewTask = $('btnNewTask');
  els.todayGrid = $('todayGrid'); els.todayDate = $('todayDate');
  els.teamGrid = $('teamGrid'); els.btnNewMember = $('btnNewMember');
  els.leadsList = $('leadsList'); els.btnNewLead = $('btnNewLead');
  els.settingsGrid = $('settingsGrid'); els.clientPortal = $('clientPortal'); els.clientScope = $('clientScope');
  els.revSummary = $('revSummary'); els.revList = $('revList'); els.revMonth = $('revMonth'); els.btnNewRevenue = $('btnNewRevenue');

  await document.fonts.ready.catch(() => {});
  state = loadState() || seedState();

  const incoming = await readHashState();
  if (incoming) {
    const r = await modal({
      title: 'تحميل نسخة من الرابط؟',
      sub: 'الرابط فيه بيانات مكتب جاهزة. تحمّلها بدل اللي على الجهاز؟',
      body: `<div class="hint">عندك ${incoming.tasks?.length || 0} مهمة و${incoming.members?.length || 0} عضو في النسخة دي.</div>`,
      buttons: [{ label: 'حمّل النسخة', cls: 'primary', value: 'load' }, { label: 'سيب اللي عندي', cls: 'ghost', value: 'cancel' }]
    });
    if (r.action === 'load') { state = incoming; persist(false); }
    history.replaceState(null, '', location.pathname + location.search);
  }

  if (!loadState()) persist(false);

  buildRoleSelect();
  bindChrome();
  bindDelegation();
  setupWelcome();
  initOffice();
  refresh();
  setView(location.hash === '#board' ? 'board' : 'office', { noPush: true });
  initNav();
}

function setupWelcome() {
  const w = $('welcome');
  if (!w) return;
  if (state.settings.welcomed) { w.hidden = true; return; }
  w.hidden = false;
  $('welcomeEnter').addEventListener('click', () => {
    w.hidden = true;
    state.settings.welcomed = true;
    persist(false);
    office?.resize();
    office?.focus('home');
  });
}

/* ---------------- persistence ---------------- */
function persist(render = true) {
  try { saveState(state); markSaving(); }
  catch (e) { toast('مقدرتش أحفظ على الجهاز', 'err'); }
  if (render) refresh();
}

function refresh() {
  renderBoard(state, els);
  renderToday(state, els);
  renderTeam(state, els);
  renderLeads(state, els);
  renderSettings(state, els);
  renderClient(state, els);
  renderRevenue(state, els);
  applyRoleUI();
  $('tabLeads').style.display = state.org.showLeads ? '' : 'none';
  if (office) office.setState(state);
  renderNav();
  renderLegend();
}

/* ---------------- roles & chrome ---------------- */
function buildRoleSelect() {
  const sel = $('roleSelect');
  const opts = [`<option value="owner">المالك — ${escapeHtml(state.members.find(m => m.isOwner)?.name || 'أنا')}</option>`];
  state.members.filter(m => !m.isOwner).forEach(m => {
    opts.push(`<option value="team:${m.id}">فريق — ${escapeHtml(m.name)}</option>`);
  });
  state.projects.forEach(p => opts.push(`<option value="client:${p.id}">عميل — ${escapeHtml(p.name)}</option>`));
  sel.innerHTML = opts.join('');
  const cur = state.settings.role === 'owner' ? 'owner'
    : state.settings.role === 'client' ? 'client:' + state.settings.clientProjectId
    : 'team:' + state.settings.memberId;
  sel.value = cur;
}

function applyRoleUI() {
  const role = state.settings.role;
  const tabs = $('tabs').querySelectorAll('button');
  tabs.forEach(b => {
    const v = b.dataset.view;
    let show = true;
    if (role === 'client') show = false;
    if (v === 'revenue' && role !== 'owner') show = false;
    if (role === 'team' && v === 'settings') show = true; // read-only
    b.style.display = show ? '' : 'none';
  });
  $('bottomNav').querySelectorAll('button').forEach(b => {
    b.style.display = role === 'client' ? (b.dataset.view === 'board' ? '' : 'none') : '';
  });
  $('btnExport').style.display = role === 'owner' ? '' : 'none';
  if (role === 'client' && currentView !== 'client') setView('client');
  if (role !== 'client' && currentView === 'client') setView('board');
}

/* ---------------- رجوع داخل التطبيق (history) ---------------- */
let navIdx = 0;
let navLock = false;
function pushNav() {
  if (navLock) return;
  try { history.pushState({ i: ++navIdx, v: currentView, p: panelOpenFlag() }, ''); } catch (e) {}
  syncBack();
}
function panelOpenFlag() { const p = $('panel'); return p && p.classList.contains('open') ? '1' : ''; }
function syncBack() {
  const b = document.getElementById('btnBack');
  if (b) b.classList.toggle('dim', !(history.state && history.state.i > 0));
}
function applySnap(s) {
  navLock = true;
  navIdx = (s && s.i) || 0;
  if (s && s.p) {
    // رجوع لخطوة القايمة مفتوحة: سيبها زي ما هي
  } else {
    if ($('panel').classList.contains('open')) closePanelRaw();
    if (s && s.v && s.v !== currentView) applyView(s.v);
  }
  navLock = false;
  syncBack();
}
function initNav() {
  try {
    history.replaceState({ i: 0, v: currentView, p: '' }, '');
    history.pushState({ i: 1, v: currentView, p: '' }, '');
  } catch (e) {}
  navIdx = 1;
  syncBack();
  const b = document.getElementById('btnBack');
  if (b) b.addEventListener('click', () => { try { history.back(); } catch (e) {} });
  window.addEventListener('popstate', (e) => {
    const s = e.state;
    if (!s || typeof s.i !== 'number' || s.i <= 0) {
      // وصلنا لأول خطوة: نطبّق الشاشة ونزرع خطوة جديدة عشان مخرجش من التطبيق
      applySnap({ i: 0, v: (s && s.v) || currentView, p: '' });
      try { history.pushState({ i: ++navIdx, v: currentView, p: panelOpenFlag() }, ''); } catch (err) {}
      syncBack();
      return;
    }
    applySnap(s);
  });
}

function setTourBtn(state) {
  const b = $('btnTour');
  if (!b) return;
  const st = state === true ? 'on' : state === false ? 'off' : state;
  b.classList.toggle('on', st !== 'off');
  b.textContent = st === 'paused' ? 'كمّل التجول' : st === 'on' ? 'إيقاف التجول' : 'تجول';
}

function applyView(name) {
  currentView = name;
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + name));
  document.querySelectorAll('#tabs button, #bottomNav button').forEach(b => b.classList.toggle('active', b.dataset.view === name));
  const b3 = document.getElementById('btn3d'), b2 = document.getElementById('btn2d');
  if (b3 && b2 && name !== 'office') { b3.classList.remove('on'); b2.classList.remove('on'); }
  if (name === 'office') { office?.resize(); }
}
function setView(name, opts) {
  const same = name === currentView;
  applyView(name);
  if (!same && !(opts && opts.noPush)) pushNav();
}

function bindChrome() {
  $('tabs').addEventListener('click', e => {
    const b = e.target.closest('button[data-view]');
    if (b) setView(b.dataset.view);
  });
  $('bottomNav').addEventListener('click', e => {
    const b = e.target.closest('button[data-view]');
    if (b) setView(b.dataset.view);
  });
  $('roleSelect').addEventListener('change', e => {
    const v = e.target.value;
    if (v === 'owner') { state.settings.role = 'owner'; }
    else if (v.startsWith('team:')) { state.settings.role = 'team'; state.settings.memberId = v.slice(5); }
    else { state.settings.role = 'client'; state.settings.clientProjectId = v.slice(7); }
    persist();
    if (state.settings.role === 'client') setView('client');
    else if (currentView === 'client') setView('board');
    toast('اتغير الدور: ' + (state.settings.role === 'owner' ? 'المالك' : state.settings.role === 'team' ? 'عضو فريق' : 'عميل'));
  });
  $('panelClose').addEventListener('click', closePanel);
  $('scrim').addEventListener('click', closePanel);
  $('btnExport').addEventListener('click', exportJSON);
  $('revMonth').addEventListener('change', () => renderRevenue(state, els));

  $('btn3d').addEventListener('click', () => {
    $('btn3d').classList.add('on'); $('btn2d').classList.remove('on');
    setView('office', { noPush: true });
    if (office) office.setFlat(false);
  });
  $('btn2d').addEventListener('click', () => {
    $('btn2d').classList.add('on'); $('btn3d').classList.remove('on');
    setView('office', { noPush: true });
    if (office) office.setFlat(true);
  });
  $('btnTour')?.addEventListener('click', () => { if (office) office.toggleTour(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closePanel(); });
  window.addEventListener('resize', () => office?.resize());
}

/* ---------------- office ---------------- */
function initOffice() {
  const canvas = $('scene');
  if (!webglAvailable()) {
    $('officeFallback').hidden = false;
    $('officeFallback').innerHTML = '<div><h3>المكتب 3D مش شغال على الجهاز ده</h3><p class="hint">المتصفح مش بيدعم WebGL. استخدم «لوحة المهام 2D» — فيها نفس الشغل.</p></div>';
    return;
  }
  try {
    office = new Office3D(canvas, {
      onSelectMember: (id) => { openMember(id); office.focus('member', id); },
      onSelectDept: (id) => { openDept(id); office.focus('dept', id); markRail('dept:' + id); },
      onSelectVault: () => { closePanel(); setView('revenue'); },
      onTourChange: (on) => setTourBtn(on)
    });
    office.setQuality(state.settings.quality === 'low' ? 'low' : 'high');
    window.__rayanOffice = office;
  } catch (e) {
    console.error(e);
    $('officeFallback').hidden = false;
    $('officeFallback').innerHTML = '<div><h3>تعذّر تشغيل المكتب 3D</h3><p class="hint">استخدم لوحة المهام 2D.</p></div>';
  }
  const presets = [
    { label: 'عرض عام', kind: 'home' },
    { label: 'الاستقبال', kind: 'reception' },
    { label: 'غرفة الاجتماعات', kind: 'meeting' },
    { label: 'دخول من الباب', kind: 'door' },
    { label: 'لوحة المهام', kind: 'board' }
  ];
  const vp = $('viewPresets');
  if (vp) {
    vp.innerHTML = presets.map(p => `<button data-preset="${p.kind}">${p.label}</button>`).join('');
    vp.addEventListener('click', e => {
      const b = e.target.closest('[data-preset]');
      if (b) office?.focus(b.dataset.preset);
    });
  }
  setTimeout(() => { const h = $('officeHint'); if (h) h.style.opacity = '0'; }, 6000);
}

const RAIL_ICONS = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="3" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.8"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.8"/></svg>',
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M3.5 12h17M12 3.5v17"/></svg>',
  briefcase: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="7.5" width="18" height="12.5" rx="2.6"/><path d="M9 7.5V5.6A1.6 1.6 0 0 1 10.6 4h2.8A1.6 1.6 0 0 1 15 5.6v1.9"/><path d="M3 13.2h18"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="3.3"/><path d="M12 3.2v2.3M12 18.5v2.3M4.9 7.9l2 1.15M17.1 14.95l2 1.15M4.9 16.1l2-1.15M17.1 9.05l2-1.15"/></svg>',
  layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3.4 21 8l-9 4.6L3 8l9-4.6Z"/><path d="M3 12.6 12 17.2l9-4.6"/><path d="M3 16.9 12 21.5l9-4.6"/></svg>',
  megaphone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 10.4v3.2A1.6 1.6 0 0 0 5.6 15.2H7l6 3.6V5.2L7 8.8H5.6A1.6 1.6 0 0 0 4 10.4Z"/><path d="M17 9.1a4.2 4.2 0 0 1 0 5.8"/><path d="M7 15.2V19"/></svg>',
  headset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4.6 14.2v-2.3a7.4 7.4 0 0 1 14.8 0v2.3"/><rect x="2.6" y="13.3" width="3.6" height="5.2" rx="1.7"/><rect x="17.8" y="13.3" width="3.6" height="5.2" rx="1.7"/><path d="M19.6 18.5v.6a2.5 2.5 0 0 1-2.5 2.5H13"/></svg>',
  printer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M7 8.2V4h10v4.2"/><rect x="3.8" y="8.2" width="16.4" height="7.2" rx="2.2"/><path d="M7 13.2h10V20H7z"/><path d="M17 11h1"/></svg>',
  archive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3.6 8.4 12 4l8.4 4.4v7.2L12 20l-8.4-4.4Z"/><path d="M3.6 8.4 12 12.9l8.4-4.5M12 12.9V20"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M5.8 17.2h12.4"/><path d="M7.4 17.2a4.6 4.6 0 0 1 9.2 0"/><path d="M12 9.2V6.6"/><circle cx="12" cy="5.2" r="1.3"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><circle cx="9" cy="8" r="3.1"/><path d="M3.6 19a5.4 5.4 0 0 1 10.8 0"/><path d="M16.2 5.4a3.1 3.1 0 0 1 0 5.9"/><path d="M17.6 13.7A5 5 0 0 1 20.6 18"/></svg>',
  clipboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="5" y="4.6" width="14" height="15.8" rx="2.6"/><path d="M9 4.6V3.2h6v1.4"/><path d="M8.6 11.2l1.7 1.7 3.1-3.1"/><path d="M8.6 16.2h6.8"/></svg>',
  safe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3.6" y="4.6" width="16.8" height="14.8" rx="2.6"/><circle cx="12" cy="12" r="3"/><path d="M12 9v-1.6M12 15v1.6M15 12h1.6M7.4 12H9"/></svg>',
  door: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M5.5 20.5V4.2a1 1 0 0 1 1.2-1l9-1.5a1 1 0 0 1 1.2 1v18.8"/><path d="M3.2 20.5h17.6"/><circle cx="14.4" cy="12" r="1"/></svg>'
};

function deptIcon(d) {
  const n = `${d.name || ''} ${d.id || ''}`;
  if (d.type === 'print' || /طباع/.test(n)) return RAIL_ICONS.printer;
  if (d.type === 'store' || /مخزن|مستودع/.test(n)) return RAIL_ICONS.archive;
  if (/تسويق|وسائط|ماركت/.test(n)) return RAIL_ICONS.megaphone;
  if (/خدمة|عملاء|دعم/.test(n)) return RAIL_ICONS.headset;
  if (/إنتاج|انتاج|محتوى/.test(n)) return RAIL_ICONS.layers;
  if (/تشغيل|عمليات/.test(n)) return RAIL_ICONS.gear;
  if (/إدارة|ادارة|مالك/.test(n)) return RAIL_ICONS.briefcase;
  return RAIL_ICONS.grid;
}

let railKey = 'home';
function markRail(key) {
  railKey = key || 'home';
  document.querySelectorAll('.rail-item').forEach(b => {
    const on = b.dataset.rail === railKey;
    b.classList.toggle('on', on);
    // على الموبايل الشريط أفقي، فبنزوّد للعنصر المختار يبان
    if (on) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  });
}

function renderNav() {
  const rail = $('railList');
  if (!rail) return;
  const item = (key, color, icon, label, badge) =>
    `<button class="rail-item" data-rail="${key}" style="--c:${color}" title="${escapeHtml(label)}">` +
    `<span class="rail-ico">${icon}</span><span class="rail-label">${escapeHtml(label)}</span>${badge || ''}</button>`;
  const parts = [item('home', '#0B3D33', RAIL_ICONS.home, 'عرض عام'), '<div class="rail-sep"></div>'];
  state.departments.forEach(d => {
    const open = state.tasks.filter(t => t.deptId === d.id && t.status !== 'done').length;
    parts.push(item('dept:' + d.id, d.color || '#0B3D33', deptIcon(d), d.name,
      open ? `<span class="rail-badge">${open}</span>` : ''));
  });
  parts.push('<div class="rail-sep"></div>');
  parts.push(item('reception', '#1F6B4A', RAIL_ICONS.bell, 'الاستقبال'));
  parts.push(item('meeting', '#5B3F8C', RAIL_ICONS.users, 'الاجتماعات'));
  parts.push(item('board', '#A9811A', RAIL_ICONS.clipboard, 'لوحة المهام'));
  parts.push(item('vault', '#C9741F', RAIL_ICONS.safe, 'الحسابات'));
  parts.push(item('door', '#0B3D33', RAIL_ICONS.door, 'دخول من الباب'));
  rail.innerHTML = parts.join('');
  markRail(railKey);
}

function renderLegend() {
  const el = $('officeLegend');
  if (!el) return;
  el.innerHTML = `<span><i style="background:#1b7f5a"></i>متاح</span>
    <span><i style="background:#e07a1f"></i>مشغول</span>
    <span><i style="background:#9aa5b1"></i>خارج المكتب</span>
    <span>${state.departments.length} أقسام</span>
    <span>${state.tasks.filter(t => t.status !== 'done').length} مهمة مفتوحة</span>`;
}

/* ---------------- side panel ---------------- */
function openPanel(html) {
  $('panelBody').innerHTML = html;
  $('panel').classList.add('open');
  $('panel').setAttribute('aria-hidden', 'false');
  $('scrim').hidden = false;
  pushNav();
}
function closePanelRaw() {
  $('panel').classList.remove('open');
  $('panel').setAttribute('aria-hidden', 'true');
  $('scrim').hidden = true;
}
function closePanel(fromHistory) {
  closePanelRaw();
  if (fromHistory !== true && history.state && history.state.p) {
    try { history.back(); } catch (e) {}
  }
}
function openMember(id) {
  const m = memberById(state, id);
  if (!m) return;
  openPanel(memberPanel(state, m));
}
function openDept(id) {
  const d = deptById(state, id);
  if (!d) return;
  openPanel(deptPanel(state, d));
}
function openTask(id) {
  const t = state.tasks.find(x => x.id === id);
  if (!t) return;
  openPanel(taskPanel(state, t));
}

/* ---------------- delegation ---------------- */
function bindDelegation() {
  document.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-task],[data-member],[data-lead],[data-goto-dept],[data-goto-member],[data-goto],[data-rail],' +
      '[data-edit-member],[data-del-member],[data-edit-dept],[data-del-dept],[data-edit-task],[data-del-task],' +
      '[data-move],[data-handoff],[data-decision],[data-set-avail],[data-new-task-for],' +
      '[data-edit-lead],[data-del-lead],[data-revenue],[data-edit-revenue],[data-del-revenue],' +
      '#btnNewTask,#btnNewMember,#btnNewMember2,#btnNewLead,#btnAddDept,#btnNewRevenue,' +
      '#saveOrg,#btnExport2,#btnImport2,#btnShareLink,#btnClearDemo,#btnReset');
    if (!el) return;
    const d = el.dataset;

    if (d.editMember) return editMember(d.editMember);
    if (d.delMember) return delMember(d.delMember);
    if (d.editDept) return editDept(d.editDept);
    if (d.delDept) return delDept(d.delDept);
    if (d.editTask) return editTask(d.editTask);
    if (d.delTask) return delTask(d.delTask);
    if (d.move) return moveTask(d.move, d.to);
    if (d.handoff) return startHandoff(d.handoff);
    if (d.decision) return toggleDecision(d.decision);
    if (d.setAvail) return cycleAvailability(d.setAvail);
    if (d.newTaskFor) return newTask({ ownerId: d.newTaskFor });
    if (d.rail) {
      const key = d.rail;
      setView('office');
      if (key.startsWith('dept:')) { const id = key.slice(5); office?.focus('dept', id); }
      else office?.focus(key);
      markRail(key);
      return;
    }
    if (d.gotoDept) { setView('office'); office?.focus('dept', d.gotoDept); markRail('dept:' + d.gotoDept); return openDept(d.gotoDept); }
    if (d.gotoMember) { setView('office'); office?.focus('member', d.gotoMember); return openMember(d.gotoMember); }
    if (d.goto === 'vault') { setView('revenue'); office?.focus('vault'); return; }
    if (d.goto) { setView('office'); office?.focus(d.goto); return; }
    if (d.editRevenue) return editRevenue(d.editRevenue);
    if (d.delRevenue) return delRevenue(d.delRevenue);
    if (d.editLead) return editLead(d.editLead);
    if (d.delLead) return delLead(d.delLead);

    if (el.id === 'btnNewTask') return newTask();
    if (el.id === 'btnNewMember' || el.id === 'btnNewMember2') return newMember();
    if (el.id === 'btnNewLead') return newLead();
    if (el.id === 'btnNewRevenue') return newRevenue();
    if (el.id === 'btnAddDept') return newDept();
    if (el.id === 'saveOrg') return saveOrg();
    if (el.id === 'btnExport2') return exportJSON();
    if (el.id === 'btnImport2') return importJSON();
    if (el.id === 'btnShareLink') return shareLink();
    if (el.id === 'btnClearDemo') return clearDemo();
    if (el.id === 'btnReset') return resetAll();

    if (d.task) return openTask(d.task);
    if (d.member) return openMember(d.member);
    if (d.lead) return editLead(d.lead);
  });
}

/* ---------------- actions: members / depts ---------------- */
function guard() {
  if (state.settings.role !== 'owner') { toast('التعديل متاح للمالك بس', 'err'); return false; }
  return true;
}

async function newMember() {
  if (!guard()) return;
  const r = await modal({ title: 'عضو فريق جديد', sub: 'املأ البيانات — تقدر تعدلها في أي وقت', body: memberForm(state) });
  if (r.action !== 'save') return;
  if (!r.data.name) { toast('الاسم مطلوب', 'err'); return; }
  state.members.push({
    id: uid('mem'), name: r.data.name, role: r.data.role, deptId: r.data.deptId, kind: r.data.kind,
    availability: r.data.availability, color: r.data.color,
    responsibilities: (r.data.responsibilities || '').split('\n').map(s => s.trim()).filter(Boolean),
    deliversTo: r.data.deliversTo, lastUpdate: nowISO(), demo: false
  });
  persist(); buildRoleSelect();
  toast('تمت إضافة العضو', 'ok');
  const last = state.members[state.members.length - 1];
  openMember(last.id);
}

async function editMember(id) {
  if (!guard()) return;
  const m = memberById(state, id);
  if (!m) return;
  const r = await modal({ title: 'تعديل عضو', sub: escapeHtml(m.name), body: memberForm(state, m) });
  if (r.action !== 'save') return;
  Object.assign(m, {
    name: r.data.name || m.name, role: r.data.role, deptId: r.data.deptId, kind: r.data.kind,
    availability: r.data.availability, color: r.data.color,
    responsibilities: (r.data.responsibilities || '').split('\n').map(s => s.trim()).filter(Boolean),
    deliversTo: r.data.deliversTo, lastUpdate: nowISO()
  });
  state.tasks.forEach(t => { if (t.ownerId === m.id) t.deptId = m.deptId; });
  persist(); buildRoleSelect();
  toast('اتحفظت بيانات العضو', 'ok');
  openMember(m.id);
}

async function delMember(id) {
  if (!guard()) return;
  const m = memberById(state, id);
  if (!m || m.isOwner) return;
  const open = state.tasks.filter(t => t.ownerId === id && t.status !== 'done').length;
  const r = await modal({
    title: 'حذف العضو؟', sub: escapeHtml(m.name),
    body: open ? `<div class="warn">عنده ${open} مهمة مفتوحة. المهام دي هتتحول لغير مسند.</div>` : '',
    buttons: [{ label: 'احذف', cls: 'danger', value: 'del' }, { label: 'إلغاء', cls: 'ghost', value: 'cancel' }]
  });
  if (r.action !== 'del') return;
  state.members = state.members.filter(x => x.id !== id);
  state.tasks.forEach(t => { if (t.ownerId === id) { t.ownerId = ''; t.updatedAt = nowISO(); } });
  if (state.settings.memberId === id) state.settings.memberId = state.members[0]?.id;
  persist(); buildRoleSelect(); closePanel();
  toast('اتحذف العضو', 'ok');
}

async function newDept() {
  if (!guard()) return;
  const r = await modal({ title: 'قسم جديد', body: deptForm() });
  if (r.action !== 'save' || !r.data.name) return;
  state.departments.push({ id: uid('dept'), name: r.data.name, color: r.data.color || DEPT_COLORS[0] });
  persist(); toast('تمت إضافة القسم', 'ok');
}

async function editDept(id) {
  if (!guard()) return;
  const d = deptById(state, id);
  if (!d) return;
  const r = await modal({ title: 'تعديل قسم', body: deptForm(d) });
  if (r.action !== 'save') return;
  d.name = r.data.name || d.name; d.color = r.data.color || d.color;
  persist(); toast('اتحفظ القسم', 'ok');
}

async function delDept(id) {
  if (!guard()) return;
  const d = deptById(state, id);
  if (!d) return;
  const members = state.members.filter(m => m.deptId === id);
  const r = await modal({
    title: 'حذف القسم؟', sub: escapeHtml(d.name),
    body: members.length ? `<div class="warn">فيه ${members.length} عضو في القسم ده. هيتنقلوا لغير قسم.</div>` : '',
    buttons: [{ label: 'احذف', cls: 'danger', value: 'del' }, { label: 'إلغاء', cls: 'ghost', value: 'cancel' }]
  });
  if (r.action !== 'del') return;
  state.departments = state.departments.filter(x => x.id !== id);
  state.members.forEach(m => { if (m.deptId === id) m.deptId = state.departments[0]?.id || ''; });
  persist(); closePanel(); toast('اتحذف القسم', 'ok');
}

async function cycleAvailability(id) {
  const m = memberById(state, id);
  if (!m) return;
  const i = AVAILABILITY.findIndex(a => a.id === m.availability);
  m.availability = AVAILABILITY[(i + 1) % AVAILABILITY.length].id;
  m.lastUpdate = nowISO();
  persist();
  toast('حالة التوفر: ' + AVAILABILITY.find(a => a.id === m.availability).label);
  openMember(id);
}

/* ---------------- actions: tasks ---------------- */
async function newTask(preset = {}) {
  if (!guard()) return;
  const r = await modal({ title: 'مهمة جديدة', sub: 'مسؤول واحد عن التسليم، وموعد ومخرج مطلوب', body: taskForm(state, null, preset), wide: true });
  if (r.action !== 'save') return;
  const d = r.data;
  if (!d.title) { toast('العنوان مطلوب', 'err'); return; }
  const owner = memberById(state, d.ownerId);
  const task = {
    id: uid('task'), title: d.title, projectId: d.projectId, ownerId: d.ownerId, deptId: owner?.deptId || '',
    due: d.due, status: d.status, output: d.output, needsDecision: !!d.needsDecision,
    createdAt: nowISO(), updatedAt: nowISO(), handoffs: [], demo: false
  };
  state.tasks.unshift(task);
  persist();
  toast('تمت إضافة المهمة', 'ok');
  openTask(task.id);
}

async function editTask(id) {
  if (!guard()) return;
  const t = state.tasks.find(x => x.id === id);
  if (!t) return;
  const r = await modal({ title: 'تعديل المهمة', body: taskForm(state, t), wide: true });
  if (r.action !== 'save') return;
  const owner = memberById(state, r.data.ownerId);
  const deptChanged = owner && owner.deptId !== t.deptId;
  Object.assign(t, {
    title: r.data.title || t.title, projectId: r.data.projectId, ownerId: r.data.ownerId,
    deptId: owner?.deptId || t.deptId, due: r.data.due, status: r.data.status,
    output: r.data.output, needsDecision: !!r.data.needsDecision, updatedAt: nowISO()
  });
  persist();
  if (deptChanged) { toast('القسم اتغير — سجّل التسليم', 'ok'); startHandoff(id); }
  else { toast('اتحفظت المهمة', 'ok'); openTask(id); }
}

async function delTask(id) {
  if (!guard()) return;
  const r = await modal({ title: 'حذف المهمة؟', buttons: [{ label: 'احذف', cls: 'danger', value: 'del' }, { label: 'إلغاء', cls: 'ghost', value: 'cancel' }] });
  if (r.action !== 'del') return;
  state.tasks = state.tasks.filter(t => t.id !== id);
  persist(); closePanel(); toast('اتحذفت المهمة', 'ok');
}

async function moveTask(id, to) {
  const t = state.tasks.find(x => x.id === id);
  if (!t) return;
  const role = state.settings.role;
  const me = memberById(state, state.settings.memberId);
  if (role !== 'owner' && !(role === 'team' && (t.ownerId === me?.id || t.deptId === me?.deptId))) {
    toast('مش مسموح لك تغيّر المهمة دي', 'err'); return;
  }
  t.status = to; t.updatedAt = nowISO();
  if (to === 'done') t.needsDecision = false;
  persist();
  toast('الحالة: ' + STATUS_LABEL[to], 'ok');
  openTask(id);
}

async function toggleDecision(id) {
  const t = state.tasks.find(x => x.id === id);
  if (!t) return;
  t.needsDecision = !t.needsDecision; t.updatedAt = nowISO();
  persist(); openTask(id);
}

async function startHandoff(id) {
  const t = state.tasks.find(x => x.id === id);
  if (!t) return;
  const r = await modal({ title: 'تسليم مهمة', sub: escapeHtml(t.title), body: handoffForm(state, t), wide: true });
  if (r.action !== 'save') return;
  const to = memberById(state, r.data.toMemberId);
  const next = memberById(state, r.data.nextOwnerId);
  t.handoffs = t.handoffs || [];
  t.handoffs.push({
    at: nowISO(), fromMemberId: t.ownerId, toMemberId: r.data.toMemberId,
    what: r.data.what, nextOwnerId: r.data.nextOwnerId, note: r.data.note || ''
  });
  t.ownerId = r.data.toMemberId;
  t.deptId = to?.deptId || t.deptId;
  t.status = r.data.status || 'review';
  t.updatedAt = nowISO();
  persist();
  toast('اتسجل التسليم لـ ' + (to?.name || '') + (next ? ' — الخطوة الجاية على ' + next.name : ''), 'ok');
  openTask(id);
}

/* ---------------- actions: leads ---------------- */
async function newLead() {
  if (!guard()) return;
  const r = await modal({ title: 'عميل محتمل جديد', body: leadForm() });
  if (r.action !== 'save' || !r.data.name) return;
  state.leads.unshift({ id: uid('lead'), ...r.data, demo: false });
  persist(); toast('تمت الإضافة', 'ok');
}

async function editLead(id) {
  const l = state.leads.find(x => x.id === id);
  if (!l) return;
  if (state.settings.role !== 'owner') { toast('التعديل متاح للمالك بس', 'err'); return; }
  const r = await modal({
    title: 'تعديل عميل محتمل', body: leadForm(l),
    buttons: [{ label: 'حفظ', cls: 'primary', value: 'save' }, { label: 'حذف', cls: 'danger', value: 'del' }, { label: 'إلغاء', cls: 'ghost', value: 'cancel' }]
  });
  if (r.action === 'cancel') return;
  if (r.action === 'del') { state.leads = state.leads.filter(x => x.id !== id); persist(); toast('اتحذف', 'ok'); return; }
  Object.assign(l, r.data);
  persist(); toast('اتحفظ', 'ok');
}

async function delLead(id) {
  state.leads = state.leads.filter(x => x.id !== id);
  persist(); toast('اتحذف', 'ok');
}

/* ---------------- actions: revenue ---------------- */
async function newRevenue() {
  if (!guard()) return;
  const r = await modal({ title: 'تسجيل إيراد', sub: 'المبلغ والتاريخ والمصدر', body: revenueForm(state) });
  if (r.action !== 'save') return;
  const amount = Number(r.data.amount);
  if (!amount || amount <= 0) { toast('اكتب مبلغ صحيح', 'err'); return; }
  state.revenues = state.revenues || [];
  state.revenues.unshift({ id: uid('rev'), amount, date: r.data.date || todayISO(), source: r.data.source, note: r.data.note || '', demo: false, createdAt: nowISO() });
  persist();
  toast('اتسجل الإيراد', 'ok');
}

async function editRevenue(id) {
  if (!guard()) return;
  const rev = (state.revenues || []).find(x => x.id === id);
  if (!rev) return;
  const r = await modal({
    title: 'تعديل إيراد', body: revenueForm(state, rev),
    buttons: [{ label: 'حفظ', cls: 'primary', value: 'save' }, { label: 'حذف', cls: 'danger', value: 'del' }, { label: 'إلغاء', cls: 'ghost', value: 'cancel' }]
  });
  if (r.action === 'cancel') return;
  if (r.action === 'del') return delRevenue(id);
  const amount = Number(r.data.amount);
  if (!amount || amount <= 0) { toast('اكتب مبلغ صحيح', 'err'); return; }
  Object.assign(rev, { amount, date: r.data.date, source: r.data.source, note: r.data.note || '', demo: false });
  persist();
  toast('اتحفظ التعديل', 'ok');
}

async function delRevenue(id) {
  if (!guard()) return;
  const r = await modal({ title: 'حذف الإيراد؟', buttons: [{ label: 'احذف', cls: 'danger', value: 'del' }, { label: 'إلغاء', cls: 'ghost', value: 'cancel' }] });
  if (r.action !== 'del') return;
  state.revenues = (state.revenues || []).filter(x => x.id !== id);
  persist();
  toast('اتحذف', 'ok');
}

/* ---------------- actions: org & data ---------------- */
function saveOrg() {
  if (!guard()) return;
  state.org.name = $('orgName').value.trim() || state.org.name;
  state.org.field = $('orgField').value.trim();
  state.org.showLeads = $('showLeads').checked;
  state.org.goals = [...document.querySelectorAll('[data-goal]')].filter(c => c.checked).map(c => c.dataset.goal);
  persist(); toast('اتحفظت بيانات النشاط', 'ok');
}

function download(name, text, type = 'application/json') {
  const blob = new Blob([text], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

function exportJSON() {
  download(`مكتب-الريان-${todayISO()}.json`, JSON.stringify(state, null, 2));
  toast('نزلت النسخة الاحتياطية', 'ok');
}

function importJSON() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json,application/json';
  input.onchange = async () => {
    const f = input.files[0];
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (!data.version || !data.members) throw new Error('bad file');
      state = data; persist(); buildRoleSelect(); toast('تم استرجاع النسخة', 'ok');
    } catch (e) { toast('الملف مش نسخة صالحة', 'err'); }
  };
  input.click();
}

async function shareLink() {
  try {
    const packed = await pack(state);
    const url = location.origin + location.pathname + '#d=' + packed;
    const r = await shareLinkModal(url);
    if (r.action === 'copy') {
      try { await navigator.clipboard.writeText(url); toast('اتنسخ الرابط', 'ok'); }
      catch (e) { toast('مقدرتش أنسخ — انسخه يدوي من الصندوق', 'err'); }
    }
  } catch (e) { toast('مقدرتش أعمل الرابط', 'err'); }
}

async function clearDemo() {
  const r = await modal({
    title: 'حذف البيانات التجريبية؟',
    sub: 'هيتشال كل عضو/قسم/مهمة/عميل معلّم «تجريبي». بياناتك الحقيقية هتفضل.',
    buttons: [{ label: 'احذف التجريبي', cls: 'danger', value: 'del' }, { label: 'إلغاء', cls: 'ghost', value: 'cancel' }]
  });
  if (r.action !== 'del') return;
  state.departments = state.departments.filter(d => !d.demo);
  state.members = state.members.filter(m => !m.demo);
  state.tasks = state.tasks.filter(t => !t.demo);
  state.leads = state.leads.filter(l => !l.demo);
  state.revenues = (state.revenues || []).filter(r => !r.demo);
  state.projects = state.projects.filter(p => !p.demo);
  state.settings.demoData = false;
  if (!state.settings.memberId || !memberById(state, state.settings.memberId)) state.settings.memberId = state.members[0]?.id;
  if (!state.projects.find(p => p.id === state.settings.clientProjectId)) state.settings.clientProjectId = state.projects[0]?.id;
  persist(); buildRoleSelect(); toast('اتشالت البيانات التجريبية', 'ok');
}

async function resetAll() {
  const r = await modal({
    title: 'تصفير التطبيق؟',
    sub: 'كل التعديلات هتتشال وهيرجع المكتب بالبيانات التجريبية.',
    buttons: [{ label: 'صفّر', cls: 'danger', value: 'del' }, { label: 'إلغاء', cls: 'ghost', value: 'cancel' }]
  });
  if (r.action !== 'del') return;
  localStorage.removeItem(STORAGE_KEY);
  state = seedState();
  persist(); buildRoleSelect(); toast('رجع للبيانات التجريبية', 'ok');
}

/* ---------------- share link encoding ---------------- */
function b64(bytes) {
  let s = '';
  bytes.forEach(b => { s += String.fromCharCode(b); });
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function unb64(str) {
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(str);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return arr;
}
async function pack(obj) {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  if (window.CompressionStream) {
    const cs = new CompressionStream('deflate-raw');
    const w = cs.writable.getWriter();
    w.write(bytes); w.close();
    const buf = await new Response(cs.readable).arrayBuffer();
    return 'z' + b64(new Uint8Array(buf));
  }
  return 'u' + b64(bytes);
}
async function unpack(str) {
  const kind = str[0];
  const bytes = unb64(str.slice(1));
  if (kind === 'z') {
    const ds = new DecompressionStream('deflate-raw');
    const w = ds.writable.getWriter();
    w.write(bytes); w.close();
    const buf = await new Response(ds.readable).arrayBuffer();
    return JSON.parse(new TextDecoder().decode(buf));
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}
async function readHashState() {
  const m = location.hash.match(/^#d=(.+)$/);
  if (!m) return null;
  try { return await unpack(decodeURIComponent(m[1])); } catch (e) { return null; }
}

boot();
