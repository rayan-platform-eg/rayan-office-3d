# الريان للخدمات التعليمية — المكتب الافتراضي ثلاثي الأبعاد

تطبيق ويب ثابت (HTML + CSS + JavaScript + three.js) يعرض مكتب افتراضي ثلاثي الأبعاد
بقاعات الأقسام والموظفين واللوحات والمهام.

## التشغيل
افتح `index.html` من خلال سيرفر ثابت (مثال: `npx serve .`) أو ارفع المجلد على أي استضافة ثابتة.

## المحتويات
- `index.html` — الواجهة
- `styles.css` — التنسيقات (RTL عربي)
- `office3d.js` — بناء المشهد ثلاثي الأبعاد
- `js/` — منطق التطبيق والبيانات
- `img/`, `fonts/`, `icons/`, `vendor/` — الأصول

## ملاحظة
هذه نسخة احتياطية من كود المشروع كما هو وقت الأخذ.

## CREDITS

### مكتبات
| المكوّن | المصدر | الرخصة |
| --- | --- | --- |
| three.js (`vendor/three.module.js`) | https://threejs.org | MIT © three.js authors |
| GLTFLoader (`vendor/GLTFLoader.js`) | https://github.com/mrdoob/three.js | MIT © three.js authors |
| BufferGeometryUtils (`vendor/BufferGeometryUtils.js`) | https://github.com/mrdoob/three.js | MIT © three.js authors |
| meshopt_decoder (`vendor/meshopt_decoder.module.js`) | https://github.com/zeux/meshoptimizer | MIT © Arseny Kapoulkine |

### موديلات
| الملف | المصدر | الرخصة / الإسناد |
| --- | --- | --- |
| `models/char_woman.glb`, `models/char_orig_02.glb` | مولّدة بـTripo H2.5 image-to-3D (https://www.tripo3d.ai) من صور الشخصيات | مخرجات مولّدة على حساب المشروع، وتخضع لشروط Tripo للاستخدام |
| `models/char_f1.glb`, `models/char_f2.glb` | موديلات بشرية واقعية من mint.gg ("Female Office Worker" و"Realistic Woman") | CC0 (Public Domain) حسب صفحة الموديل |
| `models/char_m1.glb` | موديل راجل واقعي من mint.gg ("Realistic Man") | CC0 (Public Domain) حسب صفحة الموديل |
| `models/char_m2.glb` | موديل راجل واقعي بلبس كحلي من mint.gg ("Realistic Male Character") — فرد الأمن | CC0 (Public Domain) حسب صفحة الموديل |
| `models/cesium_man.glb` | CesiumMan — CesiumJS sample models (https://github.com/CesiumGS/cesium) | CC BY 4.0 © Cesium GS, Inc. |

موديلات أخرى كانت مستخدمة مؤقتًا أثناء التطوير ورخصتها غير موضّحة أُزيلت من هذا المستودع
(`tws_01`, `tws_07`, `soldier`, `m_sec_navy`, `m_sec_grey`) ومش موجودة في النسخة المنشورة.
