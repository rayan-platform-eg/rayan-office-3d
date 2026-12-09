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
  steps: ['الطباعة', 'المخزن', 'الإنتاج والتسويق'],
  note: 'المطبوع بعد الطباعة بيروح المخزن على طول، وبعدها بيتجهّز ويطلع للإنتاج والتسويق.'
};
export const FLOW_STORE = {
  title: 'خط سير المطبوع',
  steps: ['الطباعة', 'المخزن', 'الإنتاج والتسويق'],
  note: 'المخزن بيستلم المطبوع من الطباعة، بيخزّنه ويرتّبه، وبعدها بيجهّزه للخروج للإنتاج والتسويق.'
};

export function seedState() {
  const d = (name, color, i, extra = {}) => ({ id: 'dept-' + i, name, color, demo: true, ...extra });
  const departments = [
    d('الإدارة', '#0B3D33', 1),
    d('التشغيل', '#0F5A4A', 2),
    d('الإنتاج', '#C9741F', 3),
    d('التسويق والمبيعات', '#5B3F8C', 4),
    d('خدمة العملاء', '#1F6B4A', 5),
    d('الطباعة', '#8C2F39', 6, { type: 'print', flow: FLOW_PRINT }),
    d('المخزن', '#A9811A', 7, { type: 'store', flow: FLOW_STORE }),
    d('المالية والحسابات', '#2F5D7C', 8),
    d('الموارد البشرية', '#7A3B5C', 9),
    d('الجودة والمتابعة', '#3F6B45', 10)
  ];
  const members = [
    { id: 'mem-owner', name: 'ريّان', role: 'مالك المنصة', deptId: 'dept-1', kind: 'real', isOwner: true, color: '#A9811A', availability: 'busy', responsibilities: ['إدارة المنصة والخطط', 'مراجعة المخرجات النهائية', 'قرارات النشر والأسعار'], deliversTo: 'الفريق كله', demo: false, lastUpdate: nowISO() },
    { id: 'mem-2', name: 'مسؤول التشغيل', role: 'متابعة سير العمل', deptId: 'dept-2', kind: 'virtual', color: '#0F5A4A', availability: 'free', responsibilities: ['توزيع المهام على الأقسام', 'متابعة المواعيد المتأخرة'], deliversTo: 'الإدارة', demo: true, lastUpdate: nowISO() },
    { id: 'mem-3', name: 'مسؤول الإنتاج', role: 'تنفيذ المحتوى', deptId: 'dept-3', kind: 'virtual', color: '#C9741F', availability: 'busy', responsibilities: ['تجهيز الدروس والفيديوهات', 'تجميع ملفات المراجعة النهائية'], deliversTo: 'التشغيل', demo: true, lastUpdate: nowISO() },
    { id: 'mem-4', name: 'مسؤول التسويق', role: 'التسويق والمبيعات', deptId: 'dept-4', kind: 'virtual', color: '#5B3F8C', availability: 'free', responsibilities: ['حملات الواتساب', 'متابعة العملاء المحتملين'], deliversTo: 'الإدارة', demo: true, lastUpdate: nowISO() },
    { id: 'mem-5', name: 'مسؤول خدمة العملاء', role: 'دعم الطلاب وأولياء الأمور', deptId: 'dept-5', kind: 'virtual', color: '#1F6B4A', availability: 'free', responsibilities: ['الرد على استفسارات الطلاب', 'تجميع ملاحظات المنصة'], deliversTo: 'التشغيل', demo: true, lastUpdate: nowISO() },
    { id: 'mem-6', name: 'مسؤول الطباعة', role: 'الطباعة وتجهيز المطبوعات', deptId: 'dept-6', kind: 'virtual', color: '#8C2F39', availability: 'busy', responsibilities: ['تشغيل ماكينات التصوير والطبع', 'ترتيب الأوراق وتجميع المطبوعات', 'ترتيب المحتوى التعليمي قبل الطباعة'], deliversTo: 'المخزن', demo: true, lastUpdate: nowISO() },
    { id: 'mem-7', name: 'مسؤول المخزن', role: 'استلام المطبوع وتخزينه', deptId: 'dept-7', kind: 'virtual', color: '#A9811A', availability: 'free', responsibilities: ['استلام المطبوع بعد الطباعة', 'تخزين وترتيب الأرصدة الورقية', 'تجهيز المطبوع للخروج'], deliversTo: 'الإنتاج والتسويق', demo: true, lastUpdate: nowISO() },
    { id: 'mem-8', name: 'مسؤول المالية', role: 'الحسابات والميزانيات', deptId: 'dept-8', kind: 'virtual', color: '#2F5D7C', availability: 'free', responsibilities: ['مراجعة الإيرادات والمصروفات', 'تجهيز تقارير الميزانية'], deliversTo: 'الإدارة', demo: true, lastUpdate: nowISO() },
    { id: 'mem-9', name: 'مسؤول الموارد البشرية', role: 'شؤون الفريق', deptId: 'dept-9', kind: 'virtual', color: '#7A3B5C', availability: 'free', responsibilities: ['متابعة حضور الفريق', 'تجهيز ملفات التوظيف'], deliversTo: 'الإدارة', demo: true, lastUpdate: nowISO() },
    { id: 'mem-10', name: 'مسؤول الجودة', role: 'متابعة الجودة', deptId: 'dept-10', kind: 'virtual', color: '#3F6B45', availability: 'busy', responsibilities: ['مراجعة جودة المخرجات', 'تسجيل الملاحظات والتعديلات'], deliversTo: 'الإدارة', demo: true, lastUpdate: nowISO() }
  ];
  // مساعدين (بيانات تجريبية) — ٢ لكل مدير + مسؤول خزنة في المخزن
  const asst = (id, name, deptId, mgrId, role, resp, color) => ({
    id, name, role, deptId, managerId: mgrId, kind: 'virtual', color,
    availability: 'free', responsibilities: resp, deliversTo: 'مدير القسم',
    demo: true, lastUpdate: nowISO()
  });
  members.push(
    asst('mem-1a', 'مساعد الإدارة — متابعة', 'dept-1', 'mem-owner', 'متابعة خطط العمل', ['متابعة المهام المتأخرة', 'تجهيز تقرير اليوم'], '#0B3D33'),
    asst('mem-1b', 'مساعد الإدارة — تقارير', 'dept-1', 'mem-owner', 'تقارير الأداء', ['تجميع أرقام الأقسام', 'مراجعة الإيرادات اليومية'], '#0B3D33'),
    asst('mem-2a', 'مساعد التشغيل — توزيع', 'dept-2', 'mem-2', 'توزيع المهام', ['تحويل المهام للأقسام', 'متابعة المواعيد'], '#0F5A4A'),
    asst('mem-2b', 'مساعد التشغيل — متابعة', 'dept-2', 'mem-2', 'متابعة التسليم', ['متابعة المهام المتأخرة', 'تنبيه أصحاب المهام'], '#0F5A4A'),
    asst('mem-3a', 'مساعد الإنتاج — محتوى', 'dept-3', 'mem-3', 'تجهيز المحتوى', ['تجهيز الدروس', 'تجميع ملفات المراجعة'], '#C9741F'),
    asst('mem-3b', 'مساعد الإنتاج — مراجعة', 'dept-3', 'mem-3', 'مراجعة المخرجات', ['مراجعة الأسئلة', 'تصحيح الأخطاء'], '#C9741F'),
    asst('mem-4a', 'مساعد التسويق — حملات', 'dept-4', 'mem-4', 'حملات الواتساب', ['تجهيز رسائل الحملات', 'جدولة الإرسال'], '#5B3F8C'),
    asst('mem-4b', 'مساعد التسويق — متابعة عملاء', 'dept-4', 'mem-4', 'متابعة العملاء المحتملين', ['متابعة العروض', 'تسجيل الردود'], '#5B3F8C'),
    asst('mem-5a', 'مساعد خدمة العملاء — ردود', 'dept-5', 'mem-5', 'الرد على الاستفسارات', ['الرد على الطلاب', 'تسجيل الشكاوى'], '#1F6B4A'),
    asst('mem-5b', 'مساعد خدمة العملاء — ملاحظات', 'dept-5', 'mem-5', 'تجميع الملاحظات', ['تجميع ملاحظات المنصة', 'رفع التقرير الأسبوعي'], '#1F6B4A'),
    asst('mem-6a', 'مساعد الطباعة — تشغيل', 'dept-6', 'mem-6', 'تشغيل الماكينات', ['تشغيل ماكينات التصوير', 'مراقبة الأوراق'], '#8C2F39'),
    asst('mem-6b', 'مساعد الطباعة — تجميع', 'dept-6', 'mem-6', 'تجميع المطبوعات', ['ترتيب المطبوعات', 'تسليم رزم الطباعة للمخزن'], '#8C2F39'),
    asst('mem-7a', 'مساعد المخزن — أرصدة', 'dept-7', 'mem-7', 'متابعة الأرصدة', ['جرد الأرصدة الورقية', 'تحديث سجل المخزون'], '#A9811A'),
    asst('mem-7b', 'مساعد المخزن — تجهيز', 'dept-7', 'mem-7', 'تجهيز الطلبات', ['تجهيز المطبوع للخروج', 'تسليم الطلبات'], '#A9811A'),
    asst('mem-8a', 'مساعد المالية — فواتير', 'dept-8', 'mem-8', 'تسجيل الفواتير', ['تسجيل فواتير الموردين', 'مطابقة المدفوعات'], '#2F5D7C'),
    asst('mem-8b', 'مساعد المالية — تحصيل', 'dept-8', 'mem-8', 'متابعة التحصيل', ['متابعة المستحقات', 'تنبيه العملاء بالدفع'], '#2F5D7C'),
    asst('mem-9a', 'مساعد الموارد البشرية — توظيف', 'dept-9', 'mem-9', 'ملفات التوظيف', ['فرز المتقدمين', 'تجهيز المقابلات'], '#7A3B5C'),
    asst('mem-9b', 'مساعد الموارد البشرية — حضور', 'dept-9', 'mem-9', 'متابعة الحضور', ['تسجيل الحضور والانصراف', 'تجهيز كشف الرواتب'], '#7A3B5C'),
    asst('mem-10a', 'مساعد الجودة — مراجعة', 'dept-10', 'mem-10', 'مراجعة المخرجات', ['مراجعة الدروس قبل النشر', 'تسجيل الملاحظات'], '#3F6B45'),
    asst('mem-10b', 'مساعد الجودة — متابعة', 'dept-10', 'mem-10', 'متابعة التعديلات', ['متابعة تنفيذ التعديلات', 'تقرير الجودة الأسبوعي'], '#3F6B45'),
    asst('mem-vault', 'مسؤول الحسابات', 'dept-7', 'mem-7', 'استلام الإيرادات والتحويلات البنكية وتسجيلها في الحسابات', ['استلام الإيرادات من العملاء', 'تسجيل التحويلات البنكية', 'تحديث دفتر الإيرادات اليومي'], '#A9811A')
  );

  members.push(
    { id: 'mem-reception', name: 'موظف الاستقبال', role: 'استقبال الزوار والعملاء', deptId: 'dept-1', managerId: 'mem-owner', kind: 'virtual', color: '#0B3D33', availability: 'free', responsibilities: ['استقبال الزوار', 'توجيه العملاء للأقسام'], deliversTo: 'الإدارة', demo: true, station: 'reception', lastUpdate: nowISO() },
    { id: 'mem-g1', name: 'أمن البوابة — أحمد', role: 'أمن البوابة الرئيسية', deptId: 'dept-1', managerId: 'mem-owner', kind: 'virtual', color: '#243B55', availability: 'free', responsibilities: ['تأمين المدخل', 'تسجيل دخول الزوار'], deliversTo: 'الإدارة', demo: true, station: 'gate', uniform: 'guard', lastUpdate: nowISO() },
    { id: 'mem-cleaner', name: 'عامل النظافة', role: 'نظافة المقر', deptId: 'dept-1', managerId: 'mem-owner', kind: 'virtual', color: '#5B4632', availability: 'free', responsibilities: ['نظافة الممرات والأقسام', 'تفريغ السلال'], deliversTo: 'الإدارة', demo: true, station: 'hall', uniform: 'cleaner', lastUpdate: nowISO() },
    { id: 'mem-buffet', name: 'عامل البوفيه', role: 'خدمة البوفيه والضيافة', deptId: 'dept-1', managerId: 'mem-owner', kind: 'virtual', color: '#8A6A3A', availability: 'free', responsibilities: ['تجهيز المشروبات', 'خدمة العملاء في الانتظار'], deliversTo: 'الإدارة', demo: true, station: 'buffet', uniform: 'buffet', lastUpdate: nowISO() },
    { id: 'mem-g2', name: 'أمن البوابة — محمود', role: 'أمن البوابة الرئيسية', deptId: 'dept-1', managerId: 'mem-owner', kind: 'virtual', color: '#243B55', availability: 'free', responsibilities: ['تأمين المدخل', 'تنظيم الدخول'], deliversTo: 'الإدارة', demo: true, station: 'gate', uniform: 'guard', lastUpdate: nowISO() }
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
    t('مراجعة أسئلة مادة العلوم', 'proj-1', 'mem-2', 'dept-2', today, 'review', 'قائمة تصحيحات معتمدة'),
    t('حملة الواتساب لمراجعة الترم الأول', 'proj-3', 'mem-4', 'dept-4', today, 'new', 'رسالة نهائية + جدول إرسال'),
    t('تحديث صفحة الأسئلة الشائعة', 'proj-1', 'mem-5', 'dept-5', '2026-12-05', 'doing', 'صفحة محدّثة على المنصة'),
    t('خطة محتوى الترم الثاني', 'proj-2', 'mem-owner', 'dept-1', '2026-12-15', 'new', 'ملف خطة معتمد', { needsDecision: true }),
    t('تصحيح أخطاء امتحانات الثانوي', 'proj-2', 'mem-3', 'dept-3', '2026-12-03', 'done', '14 إجابة مصححة'),
    t('طباعة مذكرة الترم الأول — أولى إعدادي', 'proj-3', 'mem-6', 'dept-6', '2026-12-11', 'doing', 'نسخ مطبوعة جاهزة للتسليم', { id: 'task-print-1' }),
    t('ترتيب المحتوى التعليمي قبل الطباعة', 'proj-1', 'mem-6', 'dept-6', '2026-12-13', 'new', 'ملف محتوى مرتب ومقسّم', { id: 'task-print-2' }),
    t('استلام رزم الطباعة وترتيبها في المخزن', 'proj-3', 'mem-7', 'dept-7', '2026-12-12', 'doing', 'رصيد مخزون محدّث', { id: 'task-store-1' })
  ];
  tasks[1].handoffs = [{
    at: nowISO(), fromMemberId: 'mem-3', toMemberId: 'mem-2',
    what: 'تم تجميع أسئلة العلوم وترتيبها', nextOwnerId: 'mem-2', note: 'محتاج مراجعة الأسئلة المحذوفة'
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
    version: 8,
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
  if (!s || (s.version || 1) >= 8) return false;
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
  const extraTasks = seed.tasks.filter(t => ['task-print-1', 'task-print-2', 'task-store-1'].includes(t.id));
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
