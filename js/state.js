// ---------- state, seed, storage, helpers ----------
export const STORAGE_KEY = 'rayan-virtual-office-v1';
export const STATUSES = [
  { id: 'new', label: 'جديدة' },
  { id: 'doing', label: 'قيد التنفيذ' },
  { id: 'review', label: 'بانتظار المراجعة' },
  { id: 'done', label: 'مكتملة' }
];
export const STATUS_LABEL = Object.fromEntries(STATUSES.map(s => [s.id, s.label]));
export const DEPT_COLORS = ['#0B3D33', '#A9811A', '#1F6B4A', '#5B3F8C', '#8C2F39', '#0F5A4A', '#C9741F'];
export const AVAILABILITY = [
  { id: 'free', label: 'متاح' },
  { id: 'busy', label: 'مشغول' },
  { id: 'out', label: 'خارج المكتب' }
];
export const MEMBER_KINDS = [
  { id: 'real', label: 'موظف حقيقي' },
  { id: 'virtual', label: 'شخصية افتراضية' },
  { id: 'ai', label: 'مساعد AI' }
];
export const LEAD_STAGES = ['جديد', 'تم التواصل', 'عرض سعر', 'تفاوض', 'تم'];
export const INTEGRATIONS = [
  { id: 'calendar', name: 'تقويم جوجل', note: 'مواعيد المهام والاجتماعات' },
  { id: 'whatsapp', name: 'واتساب', note: 'إشعارات وتسليم للفريق' },
  { id: 'gmail', name: 'البريد الإلكتروني', note: 'إرسال التسليمات والمخرجات' },
  { id: 'drive', name: 'جوجل درايف', note: 'حفظ المخرجات والملفات' },
  { id: 'crm', name: 'نظام عملاء (CRM)', note: 'مزامنة العملاء المحتملين' },
  { id: 'ai', name: 'مساعد AI', note: 'تنفيذ أو صياغة مهام تلقائيًا' }
];

export const MONTH_NAMES = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
export const monthKey = (iso) => (iso || '').slice(0, 7);
export const monthLabel = (key) => {
  if (!key) return 'كل الشهور';
  const [y, m] = key.split('-');
  return MONTH_NAMES[Number(m) - 1] + ' ' + y;
};
export const fmtMoney = (n) => new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 2 }).format(Number(n) || 0) + ' ج.م';

export const uid = (p) => p + '-' + Math.random().toString(36).slice(2, 8);
export const nowISO = () => new Date().toISOString();
export const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
export const fmtDate = (iso) => {
  if (!iso) return 'بدون موعد';
  const d = new Date(iso + 'T00:00:00');
  if (isNaN(d)) return iso;
  return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });
};
export const fmtDateTime = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  return d.toLocaleString('ar-EG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
};
export const escapeHtml = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function daysBetween(a, b) {
  const d1 = new Date(a + 'T00:00:00'), d2 = new Date(b + 'T00:00:00');
  return Math.round((d2 - d1) / 86400000);
}

export const FLOW_PRINT = {
  title: 'خط سير المطبوع',
  steps: ['الطباعة', 'الإنتاج والتسويق'],
  note: 'المطبوع بعد الطباعة بيروح المخزن على طول، وبعدها بيتجهّز ويطلع للإنتاج والتسويق.'
};
export const FLOW_STORE = {
  title: 'خط سير المطبوع',
  steps: ['الطباعة', 'الإنتاج والتسويق'],
  note: 'المخزن بيستلم المطبوع من الطباعة، بيخزّنه ويرتّبه، وبعدها بيجهّزه للخروج للإنتاج والتسويق.'
};

export function seedState() {
  const d = (name, color, i, extra = {}) => ({ id: 'dept-' + i, name, color, demo: true, ...extra });
  const departments = [
    d('الإدارة', '#0B3D33', 1),
    d('الإنتاج والطباعة', '#C9741F', 3),
    d('التسويق والمبيعات', '#5B3F8C', 4),
    d('المالية والحسابات', '#2F5D7C', 8),
  ];
  const members = [
    { id: 'mem-owner', name: 'Mr. Rayan', role: 'المدير العام', deptId: 'dept-1', kind: 'real', isOwner: true, color: '#A9811A', availability: 'busy', responsibilities: ['إدارة المنصة والخطط', 'مراجعة المخرجات النهائية', 'قرارات النشر والأسعار'], deliversTo: 'الفريق كله', demo: false, lastUpdate: nowISO() },
    { id: 'mem-3', name: 'حسناء السيد', role: 'مدير الإنتاج والطباعة', deptId: 'dept-3', kind: 'virtual', color: '#C9741F', availability: 'busy', responsibilities: ['تجهيز الدروس والفيديوهات', 'تجميع ملفات المراجعة النهائية'], deliversTo: 'الإدارة', demo: true, lastUpdate: nowISO() },
    { id: 'mem-4', name: 'منار محمد', role: 'مدير التسويق والمبيعات', deptId: 'dept-4', kind: 'virtual', color: '#5B3F8C', availability: 'free', responsibilities: ['حملات الواتساب', 'متابعة العملاء المحتملين'], deliversTo: 'الإدارة', demo: true, lastUpdate: nowISO() },
    { id: 'mem-8', name: 'ريماس حسنى', role: 'مدير المالية والحسابات', deptId: 'dept-8', kind: 'virtual', color: '#2F5D7C', availability: 'free', responsibilities: ['مراجعة الإيرادات والمصروفات', 'تجهيز تقارير الميزانية'], deliversTo: 'الإدارة', demo: true, lastUpdate: nowISO() }
  ];
  // مساعدين (بيانات تجريبية) — ٢ لكل مدير + مسؤول خزنة في المخزن
  const asst = (id, name, deptId, mgrId, role, resp, color) => ({
    id, name, role, deptId, managerId: mgrId, kind: 'virtual', color,
    availability: 'free', responsibilities: resp, deliversTo: 'مدير القسم',
    demo: true, lastUpdate: nowISO()
  });
  members.push(
    asst('mem-1a', 'منى السعيد', 'dept-1', 'mem-owner', 'سكرتارية الإدارة', ['متابعة المهام المتأخرة', 'تجهيز تقرير اليوم'], '#0B3D33'),
  );

  members.push(
    { id: 'mem-reception', name: 'عزة سرور', role: 'موظفة الاستقبال', deptId: 'dept-1', managerId: 'mem-owner', kind: 'virtual', color: '#0B3D33', availability: 'free', responsibilities: ['استقبال الزوار', 'توجيه العملاء للأقسام'], deliversTo: 'الإدارة', demo: true, station: 'reception', lastUpdate: nowISO() },
    { id: 'mem-g1', name: 'عم رمضان', role: 'فرد الأمن', deptId: 'dept-1', managerId: 'mem-owner', kind: 'virtual', color: '#243B55', availability: 'free', responsibilities: ['تأمين المدخل', 'تسجيل دخول الزوار'], deliversTo: 'الإدارة', demo: true, station: 'gate', uniform: 'guard', lastUpdate: nowISO() },
    { id: 'mem-cleaner', name: 'سماح', role: 'عاملة النظافة', deptId: 'dept-1', managerId: 'mem-owner', kind: 'virtual', color: '#5B4632', availability: 'free', responsibilities: ['نظافة الممرات والأقسام', 'تفريغ السلال'], deliversTo: 'الإدارة', demo: true, station: 'hall', uniform: 'cleaner', lastUpdate: nowISO() },
    { id: 'mem-buffet', name: 'مروة', role: 'عاملة البوفيه', deptId: 'dept-1', managerId: 'mem-owner', kind: 'virtual', color: '#8A6A3A', availability: 'free', responsibilities: ['تجهيز المشروبات', 'خدمة العملاء في الانتظار'], deliversTo: 'الإدارة', demo: true, station: 'buffet', uniform: 'buffet', lastUpdate: nowISO() },
  );

  // رجال وستات مختلطين في كل قسم
  const GENDER = {
    'mem-owner': 'm', 'mem-1a': 'f', 'mem-1b': 'm',
    'mem-2': 'm', 'mem-2a': 'f', 'mem-2b': 'm',
    'mem-3': 'f', 'mem-3a': 'm', 'mem-3b': 'f',
    'mem-4': 'm', 'mem-4a': 'f', 'mem-4b': 'm',
    'mem-5': 'f', 'mem-5a': 'm', 'mem-5b': 'f',
    'mem-6': 'm', 'mem-6a': 'f', 'mem-6b': 'm',
    'mem-7': 'm', 'mem-7a': 'f', 'mem-7b': 'm', 'mem-vault': 'f',
    'mem-8': 'f', 'mem-8a': 'm', 'mem-8b': 'f',
    'mem-9': 'm', 'mem-9a': 'f', 'mem-9b': 'm',
    'mem-10': 'f', 'mem-10a': 'm', 'mem-10b': 'f',
    'mem-reception': 'f', 'mem-g1': 'm', 'mem-g2': 'm',
    'mem-cleaner': 'm', 'mem-buffet': 'm'
  };
  members.forEach(m => { m.gender = GENDER[m.id] || m.gender || 'm'; });

  const projects = [
    { id: 'proj-1', name: 'منصة الريان — الإعدادي', client: 'داخلي', demo: true },
    { id: 'proj-2', name: 'منصة الريان — الثانوي', client: 'داخلي', demo: true },
    { id: 'proj-3', name: 'المراجعة النهائية — الترم الأول', client: 'داخلي', demo: true }
  ];
  const t = (title, project, ownerId, deptId, due, status, output, extra = {}) => ({
    id: uid('task'), title, projectId: project, ownerId, deptId, due, status, output,
    createdAt: nowISO(), updatedAt: nowISO(), handoffs: [], needsDecision: false, demo: true, ...extra
  });
  const today = todayISO();
  const tasks = [
    t('تجهيز كراسات المراجعة النهائية — أولى إعدادي', 'proj-3', 'mem-3', 'dept-3', today, 'doing', '8 ملفات PDF جاهزة للرفع'),
    t('مراجعة أسئلة مادة العلوم', 'proj-1', 'mem-3', 'dept-3', today, 'review', 'قائمة تصحيحات معتمدة'),
    t('حملة الواتساب لمراجعة الترم الأول', 'proj-3', 'mem-4', 'dept-4', today, 'new', 'رسالة نهائية + جدول إرسال'),
    t('تحديث صفحة الأسئلة الشائعة', 'proj-1', 'mem-5', 'dept-5', '2026-12-05', 'doing', 'صفحة محدّثة على المنصة'),
    t('خطة محتوى الترم الثاني', 'proj-2', 'mem-owner', 'dept-1', '2026-12-15', 'new', 'ملف خطة معتمد', { needsDecision: true }),
    t('تصحيح أخطاء امتحانات الثانوي', 'proj-2', 'mem-3', 'dept-3', '2026-12-03', 'done', '14 إجابة مصححة'),
    t('طباعة مذكرة الترم الأول — أولى إعدادي', 'proj-3', 'mem-6', 'dept-3', '2026-12-11', 'doing', 'نسخ مطبوعة جاهزة للتسليم', { id: 'task-print-1' }),
    t('ترتيب المحتوى التعليمي قبل الطباعة', 'proj-1', 'mem-6', 'dept-3', '2026-12-13', 'new', 'ملف محتوى مرتب ومقسّم', { id: 'task-print-2' }),
  ];
  tasks[1].handoffs = [{
    at: nowISO(), fromMemberId: 'mem-3', toMemberId: 'mem-3',
    what: 'تم تجميع أسئلة العلوم وترتيبها', nextOwnerId: 'mem-3', note: 'محتاج مراجعة الأسئلة المحذوفة'
  }];
  const leads = [
    { id: uid('lead'), name: 'مدرسة النور الخاصة', stage: 'تم التواصل', lastContact: '2026-12-06', nextAction: 'إرسال عرض سعر للمرحلة الإعدادية', nextDate: '2026-12-10', demo: true },
    { id: uid('lead'), name: 'سنتر الأوائل', stage: 'عرض سعر', lastContact: '2026-12-04', nextAction: 'متابعة تليفونية بعد العرض', nextDate: '2026-12-09', demo: true },
    { id: uid('lead'), name: 'ولي أمر — مجموعة 3 طلاب', stage: 'جديد', lastContact: '', nextAction: 'أول تواصل واتساب', nextDate: '2026-12-09', demo: true }
  ];
  const revenues = [
    { id: uid('rev'), amount: 1500, date: today, source: 'proj-1', note: 'اشتراك مجموعة طلاب', demo: true, createdAt: nowISO() },
    { id: uid('rev'), amount: 2500, date: today, source: 'proj-2', note: 'مدرسة النور — دفعة أولى', demo: true, createdAt: nowISO() },
    { id: uid('rev'), amount: 800, date: '2026-11-28', source: 'proj-3', note: 'سنتر الأوائل', demo: true, createdAt: nowISO() }
  ];
  return {
    version: 19,
    org: {
      name: 'الريان للخدمات التعليمية',
      field: 'خدمات تعليمية للمرحلة الإعدادية والثانوية',
      goals: ['الإنتاج', 'متابعة التسليم', 'تنظيم الفريق', 'إدارة المبيعات'],
      showLeads: true
    },
    departments, members, tasks, leads, projects, revenues,
    integrations: Object.fromEntries(INTEGRATIONS.map(i => [i.id, false])),
    settings: { role: 'owner', memberId: 'mem-owner', clientProjectId: 'proj-1', quality: 'high', demoData: true, welcomed: false },
    meta: { createdAt: nowISO(), updatedAt: nowISO() }
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s || !s.version) return null;
    if (migrateState(s)) saveState(s);
    return s;
  } catch (e) { return null; }
}

// v2/v3: أقسام الطباعة والمخزن + المسؤولين بتوعهم (بتشتغل مع أي حساب محفوظ ناقصه الأقسام دي)
export function migrateState(s) {
  if (!s || (s.version || 1) >= 19) return false;
  const seed = seedState();
  s.departments = s.departments || [];
  s.members = s.members || [];
  s.tasks = s.tasks || [];
  if ((s.version || 1) < 4) {
  const extraDepts = seed.departments.filter(d => ['dept-6', 'dept-7'].includes(d.id));
  const extraMembers = seed.members.filter(m => ['mem-6', 'mem-7'].includes(m.id));
  for (const d of extraDepts) if (!s.departments.some(x => x.id === d.id)) s.departments.push(d);
  for (const m of extraMembers) if (!s.members.some(x => x.id === m.id)) s.members.push(m);
  // مهام تجريبية لأقسام الطباعة والمخزن
  s.tasks = s.tasks || [];
  for (const t of extraTasks) if (!s.tasks.some(x => x.id === t.id)) s.tasks.push(t);
  s.version = 4;
  }
  // v5: مساعدين تجريبيين (٢ لكل مدير) + مسؤول خزنة — بيتضافوا مرة واحدة بس
  if ((s.version || 1) < 5) {
    if (s.settings?.demoData !== false) {
      const have = new Set(s.members.map(m => m.id));
      for (const m of seed.members) if (m.managerId && !have.has(m.id)) s.members.push(m);
    }
    s.version = 5;
  }
  // v6: نوع كل عضو (رجل/ست) عشان الشخصيات تبقى مختلطة
  if ((s.version || 1) < 6) {
    const G = {
      'mem-owner': 'm', 'mem-1a': 'f', 'mem-1b': 'm',
      'mem-2': 'm', 'mem-2a': 'f', 'mem-2b': 'm',
      'mem-3': 'f', 'mem-3a': 'm', 'mem-3b': 'f',
      'mem-4': 'm', 'mem-4a': 'f', 'mem-4b': 'm',
      'mem-5': 'f', 'mem-5a': 'm', 'mem-5b': 'f',
      'mem-6': 'm', 'mem-6a': 'f', 'mem-6b': 'm',
      'mem-7': 'm', 'mem-7a': 'f', 'mem-7b': 'm', 'mem-vault': 'f'
    };
    for (const m of s.members) if (!m.gender) m.gender = G[m.id] || 'm';
    s.version = 6;
  }
  // v7: 3 أقسام جديدة + مدراء ومساعدين + استقبال + أمن (من غير ما نمسح أي بيانات موجودة)
  if ((s.version || 1) < 7) {
    const have = new Set(s.members.map(m => m.id));
    for (const d of seed.departments) if (!s.departments.some(x => x.id === d.id)) s.departments.push(d);
    for (const m of seed.members) if (!have.has(m.id)) s.members.push(m);
    s.version = 7;
  }
  // v8: «الخزنة» بقت «الحسابات» في كل النصوص المحفوظة
  if ((s.version || 1) < 8) {
    const fix = v => (typeof v === 'string' ? v.replace(/الخزنة/g, 'الحسابات') : v);
    for (const m of s.members) {
      m.name = fix(m.name);
      m.role = fix(m.role);
      if (Array.isArray(m.responsibilities)) m.responsibilities = m.responsibilities.map(fix);
    }
    for (const t of s.tasks) { if (t.goal) t.goal = fix(t.goal); if (t.title) t.title = fix(t.title); }
    s.version = 8;
  }
  if ((s.version || 1) < 9) {
    // v9: مساعد واحد لكل إدارة + فرد أمن واحد
    const gone = {};
    s.members = (s.members || []).filter((m) => {
      const drop = m.id === 'mem-g2' || /^mem-\d+b$/.test(m.id);
      if (drop) gone[m.id] = true;
      return !drop;
    });
    const fix = (id) => {
      if (!id || !gone[id]) return id;
      if (/^mem-\d+b$/.test(id)) return id.replace(/b$/, 'a');
      return 'mem-g1';
    };
    (s.tasks || []).forEach((t) => { if (t.memberId) t.memberId = fix(t.memberId); });
    (s.projects || []).forEach((pr) => { if (pr.ownerId) pr.ownerId = fix(pr.ownerId); });
    s.version = 9;
  }
  if ((s.version || 1) < 10) {
    // v10: 15 شخص بالظبط — 7 مديرين + 4 مساعدين + استقبال + أمن + نظافة + بوفيه
    const keep = {'mem-owner':1,'mem-2':1,'mem-3':1,'mem-4':1,'mem-5':1,'mem-6':1,'mem-7':1,'mem-1a':1,'mem-2a':1,'mem-3a':1,'mem-4a':1,'mem-reception':1,'mem-g1':1,'mem-cleaner':1,'mem-buffet':1};
    const gone = {};
    s.members = (s.members || []).filter((m) => { const k = !!keep[m.id]; if (!k) gone[m.id] = 1; return k; });
    // أي مهمة معلّقة على شخص اتشال بتتشال معاه
    s.tasks = (s.tasks || []).filter((t) => !(t.memberId && gone[t.memberId]));
    (s.projects || []).forEach((pr) => { if (pr.ownerId && gone[pr.ownerId]) pr.ownerId = 'mem-2'; });
    if (Array.isArray(s.leads)) s.leads.forEach((l) => { if (l.memberId && gone[l.memberId]) l.memberId = 'mem-4'; });
    s.version = 10;
  }
  if ((s.version || 1) < 11) {
    // v11: شيل قسم خدمة العملاء وقسم المخزن (ومعاهم الخزنة) من المشهد والقوايم
    const goneDepts = { 'dept-5': 1, 'dept-7': 1 };
    s.departments = (s.departments || []).filter((d) => !goneDepts[d.id]);
    const gone = {};
    s.members = (s.members || []).filter((m) => {
      const drop = goneDepts[m.deptId] || m.id === 'mem-5' || m.id === 'mem-7';
      if (drop) gone[m.id] = 1;
      return !drop;
    });
    s.tasks = (s.tasks || []).filter((t) => !(t.memberId && gone[t.memberId]) && !goneDepts[t.deptId]);
    (s.projects || []).forEach((pr) => { if (goneDepts[pr.deptId]) pr.deptId = 'dept-2'; if (pr.ownerId && gone[pr.ownerId]) pr.ownerId = 'mem-2'; });
    (s.leads || []).forEach((l) => { if (gone[l.memberId]) l.memberId = 'mem-4'; if (goneDepts[l.deptId]) l.deptId = 'dept-4'; });
    s.version = 11;
  }
  if ((s.version || 1) < 12) {
    // v12: شيل قسم الموارد البشرية وقسم الجودة بالكامل
    const goneDepts = { 'dept-9': 1, 'dept-10': 1 };
    s.departments = (s.departments || []).filter((d) => !goneDepts[d.id]);
    const gone = {};
    s.members = (s.members || []).filter((m) => {
      const drop = goneDepts[m.deptId] || m.id === 'mem-9' || m.id === 'mem-10';
      if (drop) gone[m.id] = 1;
      return !drop;
    });
    s.tasks = (s.tasks || []).filter((t) => !(t.memberId && gone[t.memberId]) && !goneDepts[t.deptId]);
    (s.projects || []).forEach((pr) => { if (goneDepts[pr.deptId]) pr.deptId = 'dept-2'; if (pr.ownerId && gone[pr.ownerId]) pr.ownerId = 'mem-2'; });
    (s.leads || []).forEach((l) => { if (gone[l.memberId]) l.memberId = 'mem-4'; if (goneDepts[l.deptId]) l.deptId = 'dept-4'; });
    if (!s.members.some((m) => m.id === 'mem-8')) {
      s.members.push({ id: 'mem-8', name: 'مسؤول المالية', role: 'الحسابات والميزانيات', deptId: 'dept-8', kind: 'virtual', color: '#2F5D7C', availability: 'free', responsibilities: ['مراجعة الإيرادات والمصروفات', 'تجهيز تقارير الميزانية'], deliversTo: 'الإدارة', demo: true, lastUpdate: new Date().toISOString() });
    }
    s.version = 12;
  }
  if ((s.version || 1) < 13) {
    // v13: 11 شخص — 6 مديرين + سكرتارية + استقبال + أمن + نظافة + بوفيه
    const gone = { 'mem-2a': 1, 'mem-3a': 1, 'mem-4a': 1 };
    s.members = (s.members || []).filter((m) => !gone[m.id]);
    const sec = (s.members || []).find((m) => m.id === 'mem-1a');
    if (sec) { sec.name = 'سكرتارية'; sec.role = 'سكرتارية الإدارة'; }
    s.tasks = (s.tasks || []).filter((t) => !(t.memberId && gone[t.memberId]));
    (s.projects || []).forEach((pr) => { if (pr.ownerId && gone[pr.ownerId]) pr.ownerId = 'mem-2'; });
    (s.leads || []).forEach((l) => { if (gone[l.memberId]) l.memberId = 'mem-4'; });
    s.version = 13;
  }
  if ((s.version || 1) < 14) {
    // v14: 4 أقسام — حذف التشغيل بالكامل، والطباعة تبقى تحت الإنتاج
    const goneM = { 'mem-2': 1 };
    const goneD = { 'dept-2': 1, 'dept-6': 1 };
    s.members = (s.members || []).filter((m) => !goneM[m.id]);
    s.departments = (s.departments || []).filter((d) => !goneD[d.id]);
    const prod = (s.departments || []).find((d) => d.id === 'dept-3');
    if (prod) prod.name = 'الإنتاج والطباعة';
    (s.members || []).forEach((m) => {
      if (goneD[m.deptId]) m.deptId = 'dept-3';
      if (m.managerId && goneM[m.managerId]) m.managerId = 'mem-3';
    });
    const pr = (s.members || []).find((m) => m.id === 'mem-6');
    if (pr) { pr.name = 'مشرف الطباعة'; pr.deptId = 'dept-3'; }
    s.tasks = (s.tasks || []).filter((t) => !(t.memberId && goneM[t.memberId]));
    (s.tasks || []).forEach((t) => {
      if (goneD[t.deptId]) t.deptId = 'dept-3';
      if (goneM[t.memberId]) t.memberId = 'mem-3';
    });
    (s.projects || []).forEach((p2) => {
      if (goneD[p2.deptId]) p2.deptId = 'dept-3';
      if (goneM[p2.ownerId]) p2.ownerId = 'mem-3';
    });
    (s.leads || []).forEach((l) => {
      if (goneD[l.deptId]) l.deptId = 'dept-4';
      if (goneM[l.memberId]) l.memberId = 'mem-4';
    });
    (s.handoffs || []).forEach((h) => {
      if (goneM[h.fromMemberId]) h.fromMemberId = 'mem-3';
      if (goneM[h.toMemberId]) h.toMemberId = 'mem-3';
      if (goneM[h.nextOwnerId]) h.nextOwnerId = 'mem-3';
    });
    s.version = 14;
  }
  if ((s.version || 1) < 15) {
    // v15: أسماء الفريق المعتمدة من ريّان
    const NAMES = {
      'mem-6': ['أحمد فتحي', 'مدير الإدارة', 'dept-1'],
      'mem-1a': ['منى سعيد', 'سكرتارية الإدارة', null],
      'mem-3': ['خالد عبد العال', 'مدير الإنتاج والطباعة', null],
      'mem-4': ['هالة منير', 'مدير التسويق والمبيعات', null],
      'mem-8': ['طارق الشريف', 'مدير المالية والحسابات', null],
      'mem-reception': ['سارة إبراهيم', 'موظفة الاستقبال', null],
      'mem-g1': ['محمود عبد الله', 'فرد الأمن', null],
      'mem-cleaner': ['نادية حسن', 'عاملة النظافة', null],
      'mem-buffet': ['هدى مصطفى', 'عاملة البوفيه', null]
    };
    (s.members || []).forEach((m) => {
      const n = NAMES[m.id];
      if (!n) return;
      m.name = n[0]; m.role = n[1];
      if (n[2]) m.deptId = n[2];
    });
    s.version = 15;
  }
  if ((s.version || 1) < 16) {
    // v16: تأكيد 4 أقسام — إزالة قسم الطباعة المنفصل
    const goneD = { 'dept-2': 1, 'dept-6': 1 };
    s.departments = (s.departments || []).filter((d) => !goneD[d.id]);
    const prod = (s.departments || []).find((d) => d.id === 'dept-3');
    if (prod) prod.name = 'الإنتاج والطباعة';
    (s.members || []).forEach((m) => { if (goneD[m.deptId]) m.deptId = 'dept-3'; });
    (s.tasks || []).forEach((t) => { if (goneD[t.deptId]) t.deptId = 'dept-3'; });
    (s.projects || []).forEach((p3) => { if (goneD[p3.deptId]) p3.deptId = 'dept-3'; });
    (s.leads || []).forEach((l) => { if (goneD[l.deptId]) l.deptId = 'dept-4'; });
    s.version = 16;
  }
  if ((s.version || 1) < 17) {
    // v17: قايمة الأسماء النهائية من ريّان — 9 أشخاص بس
    const goneM = { 'mem-6': 1 };
    s.members = (s.members || []).filter((m) => !goneM[m.id]);
    s.tasks = (s.tasks || []).filter((t) => !(t.memberId && goneM[t.memberId]));
    (s.projects || []).forEach((pr) => { if (goneM[pr.ownerId]) pr.ownerId = 'mem-3'; });
    const NAMES = {
      'mem-owner': ['Mr. Rayan', 'المدير العام'],
      'mem-1a': ['منى السعيد', 'سكرتارية'],
      'mem-3': ['محمد جمال', 'مدير الإنتاج والطباعة'],
      'mem-4': ['عبدالرحمن عيسى', 'مدير التسويق والمبيعات'],
      'mem-8': ['سامح حسنى', 'مدير المالية والحسابات'],
      'mem-reception': ['عزة سرور', 'موظفة الاستقبال'],
      'mem-g1': ['عم رمضان', 'فرد الأمن'],
      'mem-cleaner': ['ام حمزة', 'عاملة النظافة'],
      'mem-buffet': ['مروة', 'عاملة البوفيه']
    };
    (s.members || []).forEach((m) => { const n = NAMES[m.id]; if (n) { m.name = n[0]; m.role = n[1]; } });
    s.version = 17;
  }
  if ((s.version || 1) < 18) {
    // v18: الأسماء النهائية المعتمدة
    const NAMES = {
      'mem-owner': ['ريان حمدى', 'المدير العام'],
      'mem-1a': ['منى السعيد', 'سكرتارية'],
      'mem-3': ['حسناء السيد', 'مدير الإنتاج والطباعة'],
      'mem-4': ['منار محمد', 'مدير التسويق والمبيعات'],
      'mem-8': ['ريماس حسنى', 'مدير المالية والحسابات'],
      'mem-reception': ['عزة سرور', 'موظفة الاستقبال'],
      'mem-g1': ['عم رمضان', 'فرد الأمن'],
      'mem-cleaner': ['سماح', 'عاملة النظافة'],
      'mem-buffet': ['مروة', 'عاملة البوفيه']
    };
    (s.members || []).forEach((m) => { const n = NAMES[m.id]; if (n) { m.name = n[0]; m.role = n[1]; } });
    s.version = 18;
  }
  if ((s.version || 1) < 19) {
    // v19: اسم المدير العام بالإنجليزي
    const o = (s.members || []).find((m) => m.id === 'mem-owner');
    if (o) { o.name = 'Mr. Rayan'; o.role = 'المدير العام'; }
    s.version = 19;
  }
  return true;
}

export function saveState(state) {
  state.meta = state.meta || {};
  state.meta.updatedAt = nowISO();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// ---- lookups ----
export const memberById = (s, id) => s.members.find(m => m.id === id);
export const deptById = (s, id) => s.departments.find(d => d.id === id);
export const projectById = (s, id) => s.projects.find(p => p.id === id);
export const memberName = (s, id) => memberById(s, id)?.name || 'غير مسند';
export const deptName = (s, id) => deptById(s, id)?.name || 'بدون قسم';
export const projectName = (s, id) => projectById(s, id)?.name || 'بدون مشروع';

export function visibleTasks(state) {
  const role = state.settings.role;
  if (role === 'owner') return state.tasks;
  if (role === 'client') return state.tasks.filter(t => t.projectId === state.settings.clientProjectId);
  const me = memberById(state, state.settings.memberId);
  if (!me) return [];
  return state.tasks.filter(t => t.ownerId === me.id || t.deptId === me.deptId);
}

export function taskBuckets(state) {
  const list = visibleTasks(state);
  const today = todayISO();
  const open = list.filter(t => t.status !== 'done');
  return {
    late: open.filter(t => t.due && daysBetween(t.due, today) > 0),
    dueToday: open.filter(t => t.due === today),
    decision: open.filter(t => t.needsDecision),
    all: list
  };
}

export function can(state, action) {
  const role = state.settings.role;
  if (role === 'owner') return true;
  if (role === 'team') return ['task.move', 'task.note'].includes(action);
  return false;
}

export function initials(name = '') {
  const parts = name.trim().split(/\s+/);
  return (parts[0]?.[0] || '؟') + (parts[1]?.[0] || '');
}

export function toast(msg, kind = '') {
  const box = document.getElementById('toasts');
  const el = document.createElement('div');
  el.className = 'toast ' + kind;
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .4s'; }, 2600);
  setTimeout(() => el.remove(), 3100);
}

export function markSaving() {
  const el = document.getElementById('saveIndicator');
  if (!el) return;
  el.textContent = 'بيتحفظ…';
  el.classList.add('saving');
  clearTimeout(markSaving._t);
  markSaving._t = setTimeout(() => {
    el.textContent = 'تم الحفظ';
    el.classList.remove('saving');
  }, 550);
}
