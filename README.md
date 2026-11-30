# WA7ED SHAWERMA — المنيو الإلكتروني ولوحة التحكم

منيو إلكتروني عربي (RTL) لمطعم **واحد شاورما**، مع لوحة تحكم لإدارة الأصناف والأسعار والإتاحة والعروض وبيانات المطعم.

المشروع يعمل بوضعين:

| الوضع | البيانات | التحديث اللحظي | الدخول |
| --- | --- | --- | --- |
| **تطوير محلي / استضافة Express** | `data/menu-state.json` عبر Express API | SSE (`/api/menu/stream`) | كلمة مرور واحدة + توكن جلسة |
| **إنتاج Vercel** | Supabase Postgres (`public.menu_state`) | Supabase Realtime | Supabase Auth (بريد وكلمة مرور) |

> إذا لم توجد متغيرات Supabase، يعمل المشروع محليًا كما هو. وإذا لم يوجد Supabase ولا API، يعرض المنيو الأساسي الثابت بدون أي crash.

## المميزات

**منيو العملاء**
- واجهة عربية RTL متوافقة مع الموبايل والديسكتوب.
- أقسام وأصناف وأحجام وأسعار وإضافات، وعروض وبوكسات.
- سلة محفوظة في المتصفح، وملاحظات لكل صنف.
- إتمام الطلب عبر واتساب مع اختيار رقم الفرع، وتوصيل أو استلام.
- تحسين الصور إلى JPEG مضغوطة لتقليل حجم التحميل.

**لوحة التحكم (`#/admin`)**
- نظرة عامة وإحصائيات المنيو.
- تعديل الأصناف: الاسم، الوصف، القسم، الأسعار/الأحجام، الوسوم، الإضافات، الإتاحة.
- إضافة أصناف جديدة، حذف ناعم (استعادة في أي وقت).
- إدارة العروض: تعديل السعر والمحتوى والإتاحة أو إخفاء العرض.
- إعدادات المطعم: الأرقام، واتساب، الوصف، والشعارات.
- إعادة تعيين كل التعديلات.
- تعمل على الموبايل والديسكتوب، مع دعم كامل للوحة المفاتيح.

## التشغيل محليًا (Express)

```bash
npm install
cp .env.example .env
# عدّل ADMIN_PASSWORD في .env
npm run dev
```

- منيو العملاء: `http://localhost:3000`
- لوحة التحكم: `http://localhost:3000/#/admin`
- الـ API: `http://localhost:8787/api/health`

> إن لم تضبط `ADMIN_PASSWORD` في بيئة التطوير، تُستخدم كلمة المرور المؤقتة `wa7ed-admin` مع تحذير في الكونسول. **في الإنتاج لن يعمل سيرفر Express بدون `ADMIN_PASSWORD`.**

### أوامر منفصلة

```bash
npm run dev:web   # Vite فقط
npm run dev:api   # API فقط (PORT=8787 افتراضيًا في التطوير)
```

### إذا كان المنفذ 3000 مشغولًا

```powershell
# PowerShell
$env:WEB_PORT=5173; npm run dev
```

```bash
# bash / macOS / Linux
WEB_PORT=5173 npm run dev
```

ثم افتح `http://localhost:5173`. الـ API يظل على 8787 وبروكسي `/api` يعمل تلقائيًا.

## إعداد Supabase للإنتاج

هذه الخطوات مرة واحدة لكل مشروع Supabase.

### 1) إنشاء المشروع والجدول

1. أنشئ مشروعًا جديدًا على [Supabase](https://supabase.com/).
2. افتح **SQL Editor** ونفّذ محتوى [`supabase/schema.sql`](supabase/schema.sql) بالكامل.
   - ينشئ جدول `public.menu_state` (صف واحد `id='main'` وعمود `data` من نوع `jsonb`).
   - يزرع صفًا فارغًا بشكل `MenuOverrides`.
   - يفعّل **RLS**: قراءة عامة، وكتابة للمستخدمين المسجلين فقط.
   - يضيف الجدول إلى `supabase_realtime` ويضبط `replica identity full`.

### 2) إنشاء حساب المسؤول

1. من **Authentication → Users → Add user** أنشئ مستخدمًا بالبريد وكلمة المرور، وفعّل تأكيد البريد (Auto Confirm).
2. من إعدادات Authentication أوقف **السماح بالتسجيل العام / Allow new users to sign up**.
3. لا تنشئ مستخدمين غير موثوقين: أي مستخدم مسجل يستطيع تعديل المنيو حسب سياسة RLS.

### 3) متغيرات البيئة

من **Project Settings → API** انسخ:

- **Project URL** → `VITE_SUPABASE_URL`
- **anon / publishable key** → `VITE_SUPABASE_ANON_KEY`

اختياري:

- `VITE_ADMIN_EMAIL` لتعبئة حقل البريد في شاشة الدخول تلقائيًا (لا تُخزّن كلمة المرور).

> ⚠️ لا تضع **service_role key** في أي متغير `VITE_*` أو في كود المتصفح. مفتاح anon عام ومحمي بـ RLS.

للتجربة المحلية مع Supabase، ضع القيم في `.env` ثم أعد تشغيل `npm run dev` (قيم `VITE_*` تُقرأ وقت التشغيل/البناء، وليست وقت الطلب). يتطلب الوضع وجود **القيمتين معًا**؛ لو واحدة ناقصة يظل التطبيق على الوضع المحلي/الثابت.

### 4) النشر على Vercel

1. ارفع المستودع إلى GitHub ثم **Import Project** في Vercel.
2. Framework Preset: **Vite**.
3. Build Command: `npm run build` — Output Directory: `dist`.
   - نفس القيم موجودة في [`vercel.json`](vercel.json).
4. أضف متغيرات البيئة `VITE_SUPABASE_URL` و`VITE_SUPABASE_ANON_KEY` (و`VITE_ADMIN_EMAIL` اختياريًا) في **Settings → Environment Variables** لكل البيئات المطلوبة.
5. أعد النشر (Redeploy) بعد أي تغيير في متغيرات `VITE_*`؛ لأنها تُدمج وقت البناء.
6. لوحة التحكم: `https://YOUR-DOMAIN/#/admin`.

`vercel.json` يقدم الملفات الثابتة أولًا (`handle: filesystem`) حتى لا تتأثر `/assets`، ثم يرجع `/api/*` بـ 404 (لا يوجد سيرفر Express على Vercel)، وأي مسار آخر إلى `index.html` للـ SPA.

> **لا يوجد SSE في وضع Supabase.** التحديث اللحظي يتم عبر Supabase Realtime، مع إعادة جلب عند رجوع التركيز للنافذة كشبكة أمان.

## الأمان و RLS

- جدول `menu_state`:
  - `SELECT`: متاح لـ `anon` و`authenticated` (المنيو عام).
  - `INSERT / UPDATE`: لـ `authenticated` فقط.
  - لا توجد سياسة حذف، والصف محمي بقيود `id='main'`.
- أي مستخدم Supabase موثوق يستطيع تعديل المنيو. أنشئ فقط حسابات المسؤولين، وأوقف التسجيل العام.
- في الوضع المحلي، كل طلبات الكتابة تتطلب `Authorization: Bearer <token>`.
- لا تُخزّن بيانات العملاء على السيرفر؛ الطلب يُرسل إلى واتساب.
- جلسة Supabase تُدار بواسطة `supabase-js`، وجلسة الوضع المحلي في `sessionStorage`.

### ملاحظة التزامن

كتابات لوحة التحكم في Supabase هي **read-modify-write** لكامل مستند JSONB. الإعداد الحالي يفترض مسؤولًا واحدًا؛ لو كتب اثنان في نفس اللحظة، آخر حفظ يغلب تعديل الآخر. لا تشغّل أكثر من محرر منيو بالتوازي.

## متغيرات البيئة

| المتغير | الوصف |
| --- | --- |
| `VITE_SUPABASE_URL` | رابط مشروع Supabase. عند ضبطه مع المفتاح يتحول التطبيق لوضع Supabase. |
| `VITE_SUPABASE_ANON_KEY` | مفتاح anon العام (وليس service_role). |
| `VITE_ADMIN_EMAIL` | اختياري: تعبئة بريد الدخول في لوحة التحكم. |
| `ADMIN_PASSWORD` | كلمة مرور الوضع المحلي/Express. إلزامية في إنتاج Express. |
| `PORT` | منفذ Express. 3000 في الإنتاج و8787 في التطوير افتراضيًا. |
| `DATA_DIR` | مجلد `menu-state.json` للوضع المحلي (افتراضيًا `./data`). |
| `DISABLE_HMR` | تعطيل HMR والمراقبة في Vite (اختياري). |

## كيف يعمل ربط البيانات؟

- المنيو الأساسي في `src/data/menuData.ts` (أصناف، أقسام، عروض، صور).
- لوحة التحكم تحفظ **تعديلات (overrides)** فقط، ثم يدمجها `src/menu/merge.ts` مع المنيو الأساسي.
- **وضع Supabase:** `src/menu/supabaseRepository.ts` يقرأ صف `menu_state` ويشترك في Realtime. `src/admin/api.ts` يوجّه الكتابات إلى Supabase Auth/Postgres.
- **الوضع المحلي:** `src/menu/MenuDataContext.tsx` يستخدم `/api/menu/state` + SSE، و`src/admin/api.ts` يستخدم `/api/admin/*` بالتوكن.
- **وضع ثابت:** بدون Supabase أو API، يظهر المنيو الأساسي فقط.

### نموذج البيانات

```json
{
  "items": { "sh-souri": { "available": false } },
  "customItems": [],
  "offers": { "offer-habayeb": { "price": 340 } },
  "customOffers": [],
  "brand": { "taglineAr": "..." },
  "updatedAt": "2026-01-01T00:00:00.000Z"
}
```

## استضافة Express على سيرفر خاص

```bash
npm run build
npm start
```

- يقدّم `dist` مع الـ API من نفس الأصل على المنفذ 3000 (أو `PORT`).
- اضبط `ADMIN_PASSWORD` قبل التشغيل.
- استخدمه فقط عندما تريد الوضع المحلي/SSE. **لا تضع متغيرات `VITE_SUPABASE_*` أثناء بناء هذه النسخة** حتى لا يتحول المتصفح إلى Supabase.
- شغّله خلف HTTPS.

## بنية المشروع

```text
supabase/schema.sql         جدول Supabase + RLS + Realtime
vercel.json                 إعداد نشر Vite SPA على Vercel
src/lib/supabase.ts         إنشاء Supabase client عند وجود المتغيرات فقط
src/menu/supabaseRepository.ts  قراءة/كتابة/Realtime لصف المنيو
src/menu/MenuDataContext.tsx    اختيار Supabase أو API المحلي أو الثابت
src/admin/api.ts            واجهة موحدة للكتابة: Supabase أو Express
src/admin/                  لوحة التحكم
server/                     API محلي (Express + JSON + SSE + password)
scripts/dev.mjs             تشغيل الواجهة والـ API معًا
src/data/                   المنيو الأساسي والصور
src/components/             شاشات منيو العملاء
data/menu-state.json        تعديلات الوضع المحلي (غير متتبع في Git)
```

## اختبارات سريعة

```bash
npm install
npx tsc --noEmit
npm run build
```

- بدون متغيرات Supabase، تأكد أن المنيو الأساسي يظهر وأن دخول `wa7ed-admin` يعمل محليًا.
- مع متغيرات Supabase، اختبر الدخول بالبريد وكلمة المرور ثم عدّل صنفًا وتأكد أنه يظهر في نافذة أخرى عبر Realtime.

## ملاحظات

- استخدم **npm** (المشروع يحدد `packageManager: npm@11.6.2`، وVercel يستخدمه). لا حاجة إلى `--legacy-peer-deps`.
- `bun.lock` محفوظ في المستودع لكنه غير مستخدم في نشر Vercel؛ npm هو مسار البناء الرسمي.
- صور الأصناف في `src/assets/images` مضغوطة لأداء أفضل.
- لوحة التحكم لا تدعم رفع الصور من الجهاز حاليًا؛ أدخل رابط صورة أو استخدم صورة القسم الافتراضية.
