// ---------- modal forms ----------
import {
  DEPT_COLORS, AVAILABILITY, MEMBER_KINDS, LEAD_STAGES, STATUSES,
  escapeHtml, uid, nowISO, todayISO, memberById, deptById
} from './state.js';

export function modal({ title, sub = '', body = '', buttons = [{ label: 'حفظ', cls: 'primary', value: 'save' }, { label: 'إلغاء', cls: 'ghost', value: 'cancel' }], wide = false }) {
  const root = document.getElementById('modalRoot');
  const wrap = document.createElement('div');
  wrap.className = 'modal-wrap';
  wrap.innerHTML = `
    <div class="modal" style="${wide ? 'width:min(720px,100%)' : ''}">
      <h3>${title}</h3>
      ${sub ? `<div class="sub">${sub}</div>` : ''}
      <form id="modalForm">${body}</form>
      <div class="modal-actions">
        ${buttons.map(b => `<button type="button" class="btn ${b.cls}" data-val="${b.value}">${b.label}</button>`).join('')}
      </div>
    </div>`;
  root.appendChild(wrap);
  const form = wrap.querySelector('#modalForm');
  return new Promise(resolve => {
    const done = (val) => {
      const data = {};
      if (form) for (const [k, v] of new FormData(form).entries()) data[k] = typeof v === 'string' ? v.trim() : v;
      form?.querySelectorAll('input[type=checkbox]').forEach(cb => { data[cb.name] = cb.checked; });
      wrap.remove();
      resolve({ action: val, data });
    };
    wrap.querySelectorAll('[data-val]').forEach(btn => btn.addEventListener('click', () => done(btn.dataset.val)));
    wrap.addEventListener('click', (e) => { if (e.target === wrap) done('cancel'); });
    form?.addEventListener('submit', (e) => { e.preventDefault(); done('save'); });
    const first = wrap.querySelector('input,select,textarea');
    if (first && window.innerWidth > 700) setTimeout(() => first.focus(), 60);
  });
}

const opt = (v, label, sel) => `<option value="${escapeHtml(v)}" ${sel ? 'selected' : ''}>${escapeHtml(label)}</option>`;

export function memberForm(state, member) {
  const m = member || { id: '', name: '', role: '', deptId: state.departments[0]?.id || '', kind: 'virtual', availability: 'free', color: DEPT_COLORS[0], responsibilities: [], deliversTo: '' };
  return `
    <div class="row-2">
      <div class="field"><label>الاسم *</label><input name="name" required value="${escapeHtml(m.name)}" placeholder="اسم العضو"></div>
      <div class="field"><label>المسمى الوظيفي</label><input name="role" value="${escapeHtml(m.role)}" placeholder="مثال: مسؤول الإنتاج"></div>
    </div>
    <div class="row-2">
      <div class="field"><label>القسم</label><select name="deptId">${state.departments.map(d => opt(d.id, d.name, d.id === m.deptId)).join('')}</select></div>
      <div class="field"><label>النوع</label><select name="kind">${MEMBER_KINDS.map(k => opt(k.id, k.label, k.id === m.kind)).join('')}</select></div>
    </div>
    <div class="row-2">
      <div class="field"><label>حالة التوفر (يدوي)</label><select name="availability">${AVAILABILITY.map(a => opt(a.id, a.label, a.id === m.availability)).join('')}</select></div>
      <div class="field"><label>اللون</label><select name="color">${DEPT_COLORS.map(c => opt(c, c, c === m.color)).join('')}</select></div>
    </div>
    <div class="field"><label>المسؤوليات (سطر لكل مسؤولية)</label><textarea name="responsibilities" placeholder="تجهيز الدروس&#10;مراجعة الملفات">${escapeHtml((m.responsibilities || []).join('\n'))}</textarea></div>
    <div class="field"><label>يسلّم لمين</label><input name="deliversTo" value="${escapeHtml(m.deliversTo || '')}" placeholder="مثال: التشغيل"></div>
    <div class="hint">«شخصية افتراضية» = للعرض بس. «موظف حقيقي» = له حساب. «مساعد AI» بيتفعّل لما يتوصل فعليًا.</div>`;
}

export function deptForm(dept) {
  const d = dept || { name: '', color: DEPT_COLORS[0] };
  return `
    <div class="field"><label>اسم القسم *</label><input name="name" required value="${escapeHtml(d.name)}" placeholder="مثال: الإنتاج"></div>
    <div class="field"><label>لون القسم</label><select name="color">${DEPT_COLORS.map(c => opt(c, c, c === d.color)).join('')}</select></div>`;
}

export function taskForm(state, task, preset = {}) {
  const t = task || {
    title: '', projectId: preset.projectId || state.projects[0]?.id || '', ownerId: preset.ownerId || state.members[0]?.id || '',
    deptId: '', due: todayISO(), status: 'new', output: '', needsDecision: false
  };
  const ownerId = t.ownerId;
  const owner = memberById(state, ownerId);
  return `
    <div class="field"><label>عنوان المهمة *</label><input name="title" required value="${escapeHtml(t.title)}" placeholder="المطلوب تنفيذه"></div>
    <div class="row-2">
      <div class="field"><label>المشروع</label><select name="projectId">${state.projects.map(p => opt(p.id, p.name, p.id === t.projectId)).join('')}</select></div>
      <div class="field"><label>الموعد</label><input type="date" name="due" value="${t.due || ''}"></div>
    </div>
    <div class="row-2">
      <div class="field"><label>المسؤول عن التسليم (واحد)</label><select name="ownerId">${state.members.map(m => opt(m.id, m.name + ' — ' + (deptById(state, m.deptId)?.name || ''), m.id === ownerId)).join('')}</select></div>
      <div class="field"><label>الحالة</label><select name="status">${STATUSES.map(s => opt(s.id, s.label, s.id === t.status)).join('')}</select></div>
    </div>
    <div class="field"><label>المخرج المطلوب</label><input name="output" value="${escapeHtml(t.output || '')}" placeholder="مثال: 8 ملفات PDF جاهزة"></div>
    <div class="field"><label><input type="checkbox" name="needsDecision" ${t.needsDecision ? 'checked' : ''}> ينتظر قرار المالك</label></div>
    <div class="hint">القسم بيتحدد من العضو المسؤول: ${owner ? escapeHtml(deptById(state, owner.deptId)?.name || 'بدون قسم') : '—'}</div>`;
}

export function handoffForm(state, task) {
  return `
    <div class="warn">التسليم بيتسجل باسم اللي سلّم، واللي اتسلّم، ومين عليه الخطوة الجاية.</div>
    <div class="field"><label>يتسلّم لمين؟</label>
      <select name="toMemberId">${state.members.filter(m => m.id !== task.ownerId).map(m => opt(m.id, m.name + ' — ' + (deptById(state, m.deptId)?.name || ''), false)).join('')}</select></div>
    <div class="field"><label>إيه اللي اتسلّم؟</label><textarea name="what" placeholder="مثال: تم تجميع ملفات أولى إعدادي ورفعها"></textarea></div>
    <div class="field"><label>مين عليه الخطوة الجاية؟</label>
      <select name="nextOwnerId">${state.members.map(m => opt(m.id, m.name, m.id === task.ownerId)).join('')}</select></div>
    <div class="field"><label>الحالة بعد التسليم</label>
      <select name="status">${STATUSES.map(s => opt(s.id, s.label, s.id === 'review')).join('')}</select></div>`;
}

export function leadForm(lead) {
  const l = lead || { name: '', stage: 'جديد', lastContact: '', nextAction: '', nextDate: '' };
  return `
    <div class="field"><label>اسم العميل / الجهة *</label><input name="name" required value="${escapeHtml(l.name)}"></div>
    <div class="row-2">
      <div class="field"><label>المرحلة</label><select name="stage">${LEAD_STAGES.map(s => opt(s, s, s === l.stage)).join('')}</select></div>
      <div class="field"><label>آخر تواصل</label><input type="date" name="lastContact" value="${l.lastContact || ''}"></div>
    </div>
    <div class="field"><label>الإجراء التالي</label><input name="nextAction" value="${escapeHtml(l.nextAction || '')}"></div>
    <div class="field"><label>ميعاد الإجراء التالي</label><input type="date" name="nextDate" value="${l.nextDate || ''}"></div>`;
}

export function revenueForm(state, rev) {
  const r = rev || { amount: '', date: todayISO(), source: state.projects[0]?.id || '', note: '' };
  return `
    <div class="row-2">
      <div class="field"><label>المبلغ (ج.م) *</label><input name="amount" type="number" min="0" step="0.01" required value="${r.amount}"></div>
      <div class="field"><label>التاريخ *</label><input name="date" type="date" required value="${r.date || todayISO()}"></div>
    </div>
    <div class="field"><label>المصدر / المشروع</label>
      <select name="source">${state.projects.map(p => opt(p.id, p.name, p.id === r.source)).join('')}</select></div>
    <div class="field"><label>ملاحظة</label><input name="note" value="${escapeHtml(r.note || '')}" placeholder="مثال: دفعة أولى من مدرسة"></div>`;
}

export function shareLinkModal(link) {
  return modal({
    title: 'رابط نسخة من البيانات',
    sub: 'افتح الرابط ده على أي جهاز تاني وهتلاقي نفس المكتب والمهام. الرابط فيه بياناتك، فمتشاركوش مع حد مش عايزه يشوفها.',
    body: `<div class="field"><label>الرابط</label><textarea readonly style="min-height:110px;direction:ltr;text-align:left">${escapeHtml(link)}</textarea></div>
      <div class="hint">النسخة اللي على الرابط ثابتة في اللحظة دي؛ التعديلات الجديدة بتحتاج رابط جديد.</div>`,
    buttons: [{ label: 'نسخ', cls: 'primary', value: 'copy' }, { label: 'إغلاق', cls: 'ghost', value: 'cancel' }]
  });
}
