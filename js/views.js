// ---------- view renderers ----------
import {
  STATUSES, STATUS_LABEL, AVAILABILITY, MEMBER_KINDS, LEAD_STAGES, INTEGRATIONS,
  fmtDate, fmtDateTime, todayISO, daysBetween, escapeHtml, initials,
  memberById, deptById, projectName, memberName, deptName, visibleTasks, taskBuckets,
  monthKey, monthLabel, fmtMoney
} from './state.js';

const KIND_LABEL = Object.fromEntries(MEMBER_KINDS.map(k => [k.id, k.label]));
const AVAIL_LABEL = Object.fromEntries(AVAILABILITY.map(a => [a.id, a.label]));

function dueChip(task) {
  const today = todayISO();
  if (!task.due) return '<span class="chip">بدون موعد</span>';
  if (task.status === 'done') return `<span class="chip">سلّم ${fmtDate(task.due)}</span>`;
  const diff = daysBetween(task.due, today);
  if (diff > 0) return `<span class="chip late">متأخر ${diff} ${diff === 1 ? 'يوم' : 'أيام'}</span>`;
  if (diff === 0) return '<span class="chip today">مطلوب النهارده</span>';
  return `<span class="chip">موعد ${fmtDate(task.due)}</span>`;
}

function avatarDot(state, memberId) {
  const m = memberById(state, memberId);
  if (!m) return '<span class="avatar-dot" style="background:#9aa5b1">؟</span>';
  return `<span class="avatar-dot" style="background:${m.color}">${escapeHtml(initials(m.name))}</span>`;
}

export function taskCard(state, task) {
  return `
  <article class="card" data-task="${task.id}" tabindex="0">
    <h4>${escapeHtml(task.title)}</h4>
    <div class="meta">
      <span class="chip">${escapeHtml(projectName(state, task.projectId))}</span>
      ${dueChip(task)}
      ${task.needsDecision ? '<span class="chip decision">ينتظر قرار المالك</span>' : ''}
      ${task.demo ? '<span class="chip demo">تجريبي</span>' : ''}
    </div>
    <div class="owner">
      ${avatarDot(state, task.ownerId)}
      <span>${escapeHtml(memberName(state, task.ownerId))}</span>
      <span class="hint">· ${escapeHtml(deptName(state, task.deptId))}</span>
    </div>
  </article>`;
}

export function renderBoard(state, els) {
  const list = visibleTasks(state);
  els.board.innerHTML = STATUSES.map(st => {
    const items = list.filter(t => t.status === st.id);
    return `
      <section class="col" data-status="${st.id}">
        <div class="col-head"><h3>${st.label}</h3><span class="count">${items.length}</span></div>
        ${items.map(t => taskCard(state, t)).join('') || '<div class="empty">مفيش مهام هنا</div>'}
      </section>`;
  }).join('');
  const role = state.settings.role;
  els.boardScope.textContent = role === 'owner' ? 'كل مهام الشركة'
    : role === 'client' ? 'مشروع العميل فقط'
    : `مهام ${memberName(state, state.settings.memberId)} وقسمه`;
  els.btnNewTask.style.display = role === 'owner' ? '' : 'none';
}

export function renderToday(state, els) {
  const b = taskBuckets(state);
  els.todayDate.textContent = new Date().toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const col = (title, sub, cls, items) => `
    <section class="today-col ${cls}">
      <h3>${title}</h3><div class="sub">${sub}</div>
      ${items.length ? items.map(t => `
        <div class="task-mini" data-task="${t.id}">
          <span>${escapeHtml(t.title)}<br><span class="hint">${escapeHtml(memberName(state, t.ownerId))} · ${escapeHtml(deptName(state, t.deptId))}</span></span>
          <span class="status-pill ${t.status}">${STATUS_LABEL[t.status]}</span>
        </div>`).join('') : '<div class="empty">مفيش حاجة هنا</div>'}
    </section>`;
  els.todayGrid.innerHTML =
    col('متأخر', 'عدّى موعده ولسه مخلصش', 'late', b.late) +
    col('المطلوب النهارده', 'موعده النهارده', 'due', b.dueToday) +
    col('ينتظر قرار المالك', 'محتاج قرار أو موافقة قبل ما يكمل', 'dec', b.decision);
}

export function renderTeam(state, els) {
  const role = state.settings.role;
  els.teamGrid.innerHTML = state.members.map(m => {
    const dept = deptById(state, m.deptId);
    const tasks = state.tasks.filter(t => t.ownerId === m.id && t.status !== 'done');
    return `
    <article class="member-card" data-member="${m.id}">
      <div class="member-top">
        <div class="member-avatar" style="background:${m.color}">${escapeHtml(initials(m.name))}</div>
        <div>
          <strong>${escapeHtml(m.name)} ${m.isOwner ? '<span class="badge owner">المالك</span>' : ''}</strong>
          <small>${escapeHtml(m.role || '')} · ${escapeHtml(dept?.name || 'بدون قسم')}</small>
        </div>
      </div>
      <div class="meta">
        <span class="badge ${m.kind}">${KIND_LABEL[m.kind]}</span>
        <span class="badge">${AVAIL_LABEL[m.availability] || 'متاح'}</span>
        <span class="badge">${tasks.length} مهمة مفتوحة</span>
        ${m.demo ? '<span class="chip demo">تجريبي</span>' : ''}
      </div>
      <div class="member-line">${escapeHtml((m.responsibilities || []).join(' · ') || 'مفيش مسؤوليات مكتوبة')}</div>
      <div class="member-line hint">يسلّم لـ: ${escapeHtml(m.deliversTo || 'غير محدد')}</div>
      ${m.managerId ? `<div class="member-line hint">مساعد لـ: ${escapeHtml(memberName(state, m.managerId))}</div>` : ''}
    </article>`;
  }).join('');
  els.btnNewMember.style.display = role === 'owner' ? '' : 'none';
}

export function renderLeads(state, els) {
  els.leadsList.innerHTML = state.leads.length ? state.leads.map(l => `
    <article class="lead" data-lead="${l.id}">
      <h4>${escapeHtml(l.name)}</h4>
      <span class="stage">${escapeHtml(l.stage)}</span>
      <div class="row"><span>آخر تواصل</span><strong>${l.lastContact ? fmtDate(l.lastContact) : 'لسه مفيش'}</strong></div>
      <div class="row"><span>الإجراء التالي</span><strong>${escapeHtml(l.nextAction || '—')}</strong></div>
      <div class="row"><span>ميعاده</span><strong>${l.nextDate ? fmtDate(l.nextDate) : '—'}</strong></div>
      ${l.demo ? '<div class="row"><span class="chip demo">تجريبي</span></div>' : ''}
    </article>`).join('') : '<div class="empty">مفيش عملاء محتملين مسجلين</div>';
  els.btnNewLead.style.display = state.settings.role === 'owner' ? '' : 'none';
}

export function renderSettings(state, els) {
  const owner = state.settings.role === 'owner';
  const goals = ['الإنتاج', 'متابعة التسليم', 'تنظيم الفريق', 'إدارة المبيعات', 'الحسابات'];
  els.settingsGrid.innerHTML = `
    <section class="set-card">
      <h3>بيانات النشاط</h3>
      <p class="sub">اسم الشركة والمجال والأهداف</p>
      <div class="field"><label>اسم الشركة أو المشروع</label>
        <input id="orgName" value="${escapeHtml(state.org.name)}" ${owner ? '' : 'disabled'}></div>
      <div class="field"><label>المجال والخدمات</label>
        <input id="orgField" value="${escapeHtml(state.org.field)}" ${owner ? '' : 'disabled'}></div>
      <div class="field"><label>أهداف المقر</label>
        <div id="goalBox" style="display:flex;flex-wrap:wrap;gap:8px">
          ${goals.map(g => `<label class="chip" style="cursor:pointer"><input type="checkbox" data-goal="${g}" ${state.org.goals.includes(g) ? 'checked' : ''} ${owner ? '' : 'disabled'}> ${g}</label>`).join('')}
        </div>
      </div>
      <div class="field"><label><input type="checkbox" id="showLeads" ${state.org.showLeads ? 'checked' : ''} ${owner ? '' : 'disabled'}> إظهار قسم العملاء المحتملين</label></div>
      ${owner ? '<button class="btn primary sm" id="saveOrg">حفظ بيانات النشاط</button>' : '<div class="hint">التعديل متاح للمالك فقط</div>'}
    </section>

    <section class="set-card">
      <h3>الأقسام</h3>
      <p class="sub">الأقسام بتظهر كمساحات في المكتب 3D</p>
      <div id="deptList">
        ${state.departments.map(d => `
          <div class="list-row">
            <i style="width:14px;height:14px;border-radius:50%;background:${d.color};display:inline-block"></i>
            <div class="grow"><strong>${escapeHtml(d.name)}</strong>
              <small>${state.members.filter(m => m.deptId === d.id).length} عضو · ${state.tasks.filter(t => t.deptId === d.id && t.status !== 'done').length} مهمة مفتوحة</small></div>
            ${owner ? `<button class="btn sm" data-edit-dept="${d.id}">تعديل</button><button class="btn sm danger" data-del-dept="${d.id}">حذف</button>` : ''}
          </div>`).join('')}
      </div>
      ${owner ? '<button class="btn sm primary" id="btnAddDept" style="margin-top:10px">+ قسم جديد</button>' : ''}
    </section>

    <section class="set-card">
      <h3>الفريق</h3>
      <p class="sub">كل عضو: الاسم، المسمى، القسم، المسؤوليات، ويسلّم لمين</p>
      <div id="memberList">
        ${state.members.map(m => `
          <div class="list-row">
            <span class="avatar-dot" style="background:${m.color}">${escapeHtml(initials(m.name))}</span>
            <div class="grow"><strong>${escapeHtml(m.name)}</strong>
              <small>${escapeHtml(m.role || '')} · ${escapeHtml(deptName(state, m.deptId))} · ${KIND_LABEL[m.kind]}</small></div>
            ${owner ? `<button class="btn sm" data-edit-member="${m.id}">تعديل</button>${m.isOwner ? '' : `<button class="btn sm danger" data-del-member="${m.id}">حذف</button>`}` : ''}
          </div>`).join('')}
      </div>
      ${owner ? '<button class="btn sm primary" id="btnAddMember2" style="margin-top:10px">+ عضو فريق</button>' : ''}
    </section>

    <section class="set-card">
      <h3>الصلاحيات</h3>
      <p class="sub">إنت بتشوف التطبيق دلوقتي كـ: <strong>${state.settings.role === 'owner' ? 'المالك' : state.settings.role === 'team' ? 'عضو فريق' : 'عميل'}</strong></p>
      <div class="list-row"><div class="grow"><strong>المالك</strong><small>كل الإعدادات والصلاحيات والمهام</small></div><span class="off">كامل</span></div>
      <div class="list-row"><div class="grow"><strong>عضو الفريق</strong><small>يشوف مهامه ومهام قسمه، ويحدّث حالتها ويسلّم</small></div><span class="off">محدود</span></div>
      <div class="list-row"><div class="grow"><strong>العميل</strong><small>يشوف مشروعه ومخرجاته فقط</small></div><span class="off">قراءة</span></div>
      <div class="hint" style="margin-top:10px">تبديل الدور من فوق بيغيّر اللي بيتعرض. الحماية هنا داخل التطبيق على الجهاز، ومحتاجة تسجيل دخول حقيقي لو التطبيق اتحط على سيرفر.</div>
    </section>

    <section class="set-card">
      <h3>التكاملات</h3>
      <p class="sub">اللي مش متوصل بيظهر معطّل — مفيش رسالة أو تعديل خارجي بيحصل من غير ربط وموافقة</p>
      ${INTEGRATIONS.map(i => `
        <div class="integration">
          <div><div class="t">${i.name}</div><div class="s">${i.note}</div></div>
          <span class="off">غير متصل</span>
        </div>`).join('')}
    </section>

    <section class="set-card">
      <h3>البيانات والنسخ</h3>
      <p class="sub">الحفظ بيحصل على الجهاز ده تلقائيًا</p>
      <div class="list-row"><div class="grow"><strong>نسخة احتياطية (ملف)</strong><small>نزّل ملف JSON فيه كل البيانات</small></div>
        <button class="btn sm" id="btnExport2">تنزيل</button></div>
      <div class="list-row"><div class="grow"><strong>استرجاع نسخة</strong><small>اختار ملف النسخة الاحتياطية</small></div>
        <button class="btn sm" id="btnImport2">استرجاع</button></div>
      <div class="list-row"><div class="grow"><strong>رابط نسخة</strong><small>يفتح نفس البيانات على أي جهاز تاني</small></div>
        <button class="btn sm" id="btnShareLink">إنشاء رابط</button></div>
      ${state.settings.demoData ? `<div class="list-row"><div class="grow"><strong>حذف البيانات التجريبية</strong><small>يمسح كل حاجة معلّمة «تجريبي» ويسيب بياناتك الحقيقية</small></div>
        <button class="btn sm danger" id="btnClearDemo">حذف</button></div>` : ''}
      <div class="list-row"><div class="grow"><strong>تصفير التطبيق</strong><small>يرجّع البيانات التجريبية من الأول</small></div>
        <button class="btn sm danger" id="btnReset">تصفير</button></div>
    </section>`;
}

export function renderClient(state, els) {
  const proj = state.settings.clientProjectId;
  const tasks = state.tasks.filter(t => t.projectId === proj);
  els.clientScope.textContent = projectName(state, proj);
  const done = tasks.filter(t => t.status === 'done');
  els.clientPortal.innerHTML = `
    <section class="set-card">
      <h3>${escapeHtml(projectName(state, proj))}</h3>
      <p class="sub">${done.length} من ${tasks.length} مهمة خلصت</p>
      ${tasks.map(t => `
        <div class="client-item">
          <h4>${escapeHtml(t.title)}</h4>
          <div class="meta">
            <span class="status-pill ${t.status}">${STATUS_LABEL[t.status]}</span>
            <span>${t.due ? 'الموعد: ' + fmtDate(t.due) : 'بدون موعد'}</span>
            <span>المخرج المطلوب: ${escapeHtml(t.output || '—')}</span>
          </div>
        </div>`).join('') || '<div class="empty">مفيش مهام في المشروع ده</div>'}
    </section>`;
}

export function renderRevenue(state, els) {
  const list = (state.revenues || []).slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const months = [...new Set(list.map(r => monthKey(r.date)))].filter(Boolean).sort().reverse();
  const current = els.revMonth.value || 'all';
  if (els.revMonth.dataset.months !== months.join(',')) {
    els.revMonth.innerHTML = `<option value="all">كل الشهور</option>` +
      months.map(m => `<option value="${m}">${monthLabel(m)}</option>`).join('');
    els.revMonth.dataset.months = months.join(',');
    els.revMonth.value = months.includes(current) ? current : 'all';
  }
  const sel = els.revMonth.value || 'all';
  const shown = sel === 'all' ? list : list.filter(r => monthKey(r.date) === sel);
  const monthTotal = shown.reduce((a, r) => a + Number(r.amount || 0), 0);
  const allTotal = list.reduce((a, r) => a + Number(r.amount || 0), 0);
  const isOwner = state.settings.role === 'owner';

  els.revSummary.innerHTML = `
    <div class="rev-card"><span>${sel === 'all' ? 'إجمالي المسجل' : 'إجمالي الشهر'}</span><strong>${fmtMoney(monthTotal)}</strong><small>${sel === 'all' ? '' : monthLabel(sel) + ' · '}${shown.length} عملية</small></div>
    <div class="rev-card"><span>الإجمالي الكلي</span><strong>${fmtMoney(allTotal)}</strong><small>${list.length} عملية مسجلة</small></div>
    <div class="rev-card"><span>الشهر الحالي</span><strong>${fmtMoney(list.filter(r => monthKey(r.date) === monthKey(todayISO())).reduce((a, r) => a + Number(r.amount || 0), 0))}</strong><small>${monthLabel(monthKey(todayISO()))}</small></div>`;

  els.revList.innerHTML = shown.length ? shown.map(r => `
    <article class="rev-row" data-revenue="${r.id}">
      <div class="rev-main">
        <strong>${escapeHtml(projectName(state, r.source))}</strong>
        <small>${fmtDate(r.date)}${r.note ? ' · ' + escapeHtml(r.note) : ''}</small>
      </div>
      <div class="rev-amount">${fmtMoney(r.amount)}</div>
      ${r.demo ? '<span class="chip demo">تجريبي</span>' : ''}
      ${isOwner ? `<div class="rev-actions"><button class="btn sm" data-edit-revenue="${r.id}">تعديل</button><button class="btn sm danger" data-del-revenue="${r.id}">حذف</button></div>` : ''}
    </article>`).join('') : '<div class="empty">مفيش إيرادات مسجلة في الفترة دي</div>';

  els.btnNewRevenue.style.display = isOwner ? '' : 'none';
}

// ---------- side panel content ----------
export function memberPanel(state, member) {
  const dept = deptById(state, member.deptId);
  const tasks = state.tasks.filter(t => t.ownerId === member.id);
  const open = tasks.filter(t => t.status !== 'done');
  return `
    <h2>${escapeHtml(member.name)} ${member.isOwner ? '<span class="badge owner">المالك</span>' : ''}</h2>
    <div class="sub">${escapeHtml(member.role || '')} · ${escapeHtml(dept?.name || 'بدون قسم')}</div>
    <div class="meta" style="display:flex;gap:6px;flex-wrap:wrap">
      <span class="badge ${member.kind}">${KIND_LABEL[member.kind]}</span>
      <span class="badge">${AVAIL_LABEL[member.availability] || 'متاح'}</span>
      <span class="badge">${open.length} مهمة مفتوحة</span>
    </div>
    <div class="panel-section">
      <h4>المسؤوليات</h4>
      <ul>${(member.responsibilities || []).map(r => `<li>${escapeHtml(r)}</li>`).join('') || '<li>مفيش مسؤوليات مكتوبة</li>'}</ul>
    </div>
    <div class="panel-section">
      <h4>المهام الحالية</h4>
      ${open.length ? open.map(t => `
        <div class="task-mini" data-task="${t.id}">
          <span>${escapeHtml(t.title)}<br><span class="hint">${t.due ? fmtDate(t.due) : 'بدون موعد'}</span></span>
          <span class="status-pill ${t.status}">${STATUS_LABEL[t.status]}</span>
        </div>`).join('') : '<div class="hint">مفيش مهام مفتوحة</div>'}
    </div>
    <div class="panel-section">
      <h4>بيسلّم لمين</h4>
      <div class="hint">${escapeHtml(member.deliversTo || 'غير محدد')}</div>
    </div>
    <div class="panel-section">
      <h4>آخر تحديث</h4>
      <div class="hint">${fmtDateTime(member.lastUpdate)}</div>
    </div>
    ${state.settings.role === 'owner' ? `
    <div class="panel-section" style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn sm" data-edit-member="${member.id}">تعديل بيانات العضو</button>
      <button class="btn sm" data-new-task-for="${member.id}">+ مهمة له</button>
      <button class="btn sm" data-set-avail="${member.id}">تغيير حالة التوفر</button>
    </div>` : ''}`;
}

export function deptPanel(state, dept) {
  const members = state.members.filter(m => m.deptId === dept.id);
  const tasks = state.tasks.filter(t => t.deptId === dept.id && t.status !== 'done');
  return `
    <h2>${escapeHtml(dept.name)}</h2>
    <div class="sub">${members.length} عضو · ${tasks.length} مهمة مفتوحة</div>
    <div class="panel-section">
      <h4>أعضاء القسم</h4>
      ${members.map(m => `<div class="task-mini" data-member="${m.id}">
        <span><span class="avatar-dot" style="background:${m.color};vertical-align:middle">${escapeHtml(initials(m.name))}</span> ${escapeHtml(m.name)}</span>
        <span class="hint">${escapeHtml(m.role || '')}</span></div>`).join('') || '<div class="hint">مفيش أعضاء في القسم ده</div>'}
    </div>
    <div class="panel-section">
      <h4>مهام القسم المفتوحة</h4>
      ${tasks.map(t => `<div class="task-mini" data-task="${t.id}">
        <span>${escapeHtml(t.title)}</span><span class="status-pill ${t.status}">${STATUS_LABEL[t.status]}</span></div>`).join('') || '<div class="hint">مفيش مهام مفتوحة</div>'}
    </div>
    ${dept.flow ? `<div class="panel-section">
      <h4>${escapeHtml(dept.flow.title || 'خط سير الشغل')}</h4>
      <div class="flow-row">${dept.flow.steps.map((s, i) => `${i ? '<span class="flow-arrow">←</span>' : ''}<span class="flow-step${i === dept.flow.steps.indexOf(dept.name) ? ' on' : ''}">${escapeHtml(s)}</span>`).join('')}</div>
      <div class="hint" style="margin-top:8px">${escapeHtml(dept.flow.note || '')}</div>
    </div>` : ''}
    ${state.settings.role === 'owner' ? `<div class="panel-section"><button class="btn sm" data-edit-dept="${dept.id}">تعديل القسم</button></div>` : ''}`;
}

export function taskPanel(state, task) {
  const role = state.settings.role;
  const canMove = role === 'owner' || (role === 'team' && task.ownerId === state.settings.memberId) || (role === 'team' && task.deptId === memberById(state, state.settings.memberId)?.deptId);
  return `
    <h2>${escapeHtml(task.title)}</h2>
    <div class="sub">${escapeHtml(projectName(state, task.projectId))}</div>
    <div class="meta" style="display:flex;gap:6px;flex-wrap:wrap">
      <span class="status-pill ${task.status}">${STATUS_LABEL[task.status]}</span>
      ${dueChip(task)}
      ${task.needsDecision ? '<span class="chip decision">ينتظر قرار المالك</span>' : ''}
      ${task.demo ? '<span class="chip demo">بيانات تجريبية</span>' : ''}
    </div>
    <div class="panel-section">
      <h4>المسؤول عن التسليم</h4>
      <div>${avatarDot(state, task.ownerId)} <strong>${escapeHtml(memberName(state, task.ownerId))}</strong>
        <span class="hint">· ${escapeHtml(deptName(state, task.deptId))}</span></div>
    </div>
    <div class="panel-section">
      <h4>المخرج المطلوب</h4>
      <div class="hint">${escapeHtml(task.output || 'مش محدد')}</div>
    </div>
    <div class="panel-section">
      <h4>سجل التسليم بين الأقسام</h4>
      ${(task.handoffs || []).length ? (task.handoffs || []).map(h => `
        <div class="task-mini" style="display:block">
          <div><strong>${escapeHtml(memberName(state, h.fromMemberId))}</strong> سلّم لـ <strong>${escapeHtml(memberName(state, h.toMemberId))}</strong>
            <span class="hint">· ${fmtDateTime(h.at)}</span></div>
          <div class="hint">اتسلّم: ${escapeHtml(h.what || '—')}</div>
          <div class="hint">الخطوة الجاية على: ${escapeHtml(memberName(state, h.nextOwnerId || h.toMemberId))}</div>
        </div>`).join('') : '<div class="hint">مفيش تسليمات مسجلة</div>'}
    </div>
    ${canMove ? `
    <div class="panel-section">
      <h4>تحديث الحالة</h4>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        ${STATUSES.filter(s => s.id !== task.status).map(s => `<button class="btn sm" data-move="${task.id}" data-to="${s.id}">${s.label}</button>`).join('')}
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
        <button class="btn sm" data-handoff="${task.id}">تسليم لقسم/عضو تاني</button>
        <button class="btn sm" data-decision="${task.id}">${task.needsDecision ? 'شيل علامة قرار المالك' : 'علّم كـ ينتظر قرار المالك'}</button>
      </div>
    </div>` : '<div class="panel-section hint">التعديل متاح للمالك أو المسؤول عن المهمة</div>'}
    ${state.settings.role === 'owner' ? `
    <div class="panel-section" style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn sm" data-edit-task="${task.id}">تعديل المهمة</button>
      <button class="btn sm danger" data-del-task="${task.id}">حذف</button>
    </div>` : ''}`;
}
