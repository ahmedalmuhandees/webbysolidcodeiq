# Geneva Lake / بحيرة جنيف — ذاكرة المشروع

موقع تفاعلي ثابت (Static) لعرض المخطط الرئيسي (Masterplan) لمشروع **Geneva Lake** التابع لـ **Alasem · Iraq Trade Center (ITC)**. الواجهة مطابقة لتصميم مرجعي بصري؛ التفاعل عبر نقر مناطق مرقّمة على الخريطة.

---

## التقنية

| البند | التفاصيل |
|--------|-----------|
| النوع | HTML + CSS + Vanilla JS (بدون إطار عمل) |
| الصفحة الرئيسية | `index.html` |
| التحويل | `home.html` → يعيد التوجيه إلى `index.html` |
| البيانات | `js/data.js` → `window.GENEVA_DATA` |
| المنطق | `js/app.js` |
| الأنماط | `css/styles.css` |
| النشر | Vercel (`vercel.json` لكاش الصور والـ CSS/JS) |
| الريموت | `https://github.com/ahmedalmuhandees/webbysolidcodeiq.git` |
| الخطوط | Montserrat (EN) + Tajawal (AR) من Google Fonts |
| اللغة الافتراضية | عربية RTL، تُحفظ في `localStorage` بمفتاح `geneva-lang` |

**تشغيل محلي:**

```bash
python3 -m http.server 8080
# ثم http://localhost:8080
```

لا تفتح عبر `file://` — المسارات والصور تحتاج خادماً محلياً.

Cache-busting عبر query على الأصول: `styles.css?v=23`, `data.js?v=20`, `app.js?v=20`.

---

## هيكل الملفات

```
manhel-website/
├── index.html          # المشهد الكامل (خريطة + لوحة تفاصيل + lightbox)
├── home.html           # redirect → index.html
├── css/styles.css      # تخطيط كامل، معرض رأسي، تفاصيل، موبايل
├── js/
│   ├── data.js         # المناطق، الألوان، الإحداثيات، مسارات الصور
│   └── app.js          # hotspots، تفاصيل، معرض، lightbox، لغة
├── 1/                  # صور منطقة 1 (Geneva) — 5 ملفات webp
├── 2/                  # صور منطقة 2 (Baghdad) — 13 ملف webp
├── as/                 # أصول الواجهة والخريطة والقطع الملونة
│   ├── BACKGROUND.webp # خلفية المخطط
│   ├── FADE.webp       # تدرج علوي يُلوَّن بلون المنطقة النشطة
│   ├── ITC AREAS.png   # دبابيس مواقع ITC
│   ├── logos-lockup.png
│   ├── RECT.png        # خلفية شريط الرقم (منطقة 1)
│   ├── 1–7 *.png       # أشكال القطع (parcels) على الخريطة
│   └── ui/             # عناوين شفافة، أرقام، حلقة المناطق، ITC BIG
├── vercel.json
├── README.md
└── AGENTS.md           # هذا الملف — ذاكرة للوكيل
```

---

## تجربة المستخدم (UX)

1. **المشهد الرئيسي:** خريطة كاملة الشاشة + 7 قطع ملونة + حلقة زخرفية + شعارات Alasem/ITC + زر AR/EN.
2. **Hotspots:** فقط المناطق `enabled: true` قابلة للنقر (حالياً 1 و 2). تظهر بنبضة خفيفة عند التمرير.
3. **لوحة التفاصيل (يمين):** عند فتح منطقة: عناوين AR/EN + وصف، معرض صور رأسي (بطاقة ملونة أمامية + رمادي خلفها)، شريط رقم عمودي بلون المنطقة، وتنقل أرقام 1–7.
4. **Fade علوي:** `FADE.webp` + tint بلون المنطقة (`--fade-color` / `--zone-color`).
5. **مناطق غير مفعّلة (3–7):** من شريط التنقل تُغلق اللوحة ويُومض الـ parcel على الخريطة (`is-flash`).
6. **Lightbox:** نقر/لمس الصورة يفتح عرضاً ملء الشاشة مع أسهم ومصغّرات وسحب أفقي و Escape.
7. **إغلاق:** زر الرجوع `‹` أو Escape (إن لم يكن lightbox مفتوحاً).

---

## المناطق السبع

| # | الاسم EN | الاسم AR | اللون | مفعّلة | مجلد الصور |
|---|----------|----------|--------|--------|------------|
| 1 | Geneva Lake | بحيرة جنيف | `#4AA3B6` | نعم | `1/` (5 صور) |
| 2 | Baghdad Lake | بحيرة بغداد | `#017EFF` | نعم | `2/` (13 صورة) |
| 3 | Emerald Lake | بحيرة إميرالد | `#9F8761` | لا | — |
| 4 | Moraine Lake | بحيرة موراين | `#8040B0` | لا | — |
| 5 | Lugano Lake | بحيرة لوغانو | `#495840` | لا | — |
| 6 | Victoria Lake | بحيرة فيكتوريا | `#B66D4A` | لا | — |
| 7 | Como Lake | بحيرة كومو | `#90AD51` | لا | — |

**أوصاف مفعّلة:**

- Zone 1: EN `Green areas + walk areas for public` / AR `مناطق خضراء وممرات للمشي للعامة`
- Zone 2: EN `People · Places · A Brighter Tomorrow` / AR `ناس · أماكن · غدٌ أكثر إشراقاً`

---

## نموذج بيانات المنطقة (`js/data.js`)

كل عنصر في `zones[]`:

```js
{
  id: 1,
  enabled: true,                 // false = لا hotspot ولا لوحة تفاصيل
  color: "#4AA3B6",
  name: { en, ar },
  description: { en, ar },
  shape: "as/1 - GENEVA.png",    // صورة الـ parcel
  shapeBox: { left, top, width, height }, // نسب % من المشهد
  hotspot: { x, y },             // نسب % لمركز زر النقر
  detail: {                      // null إن لم تُفعَّل
    photo,                       // صورة أساسية (اختياري إن وُجدت photos)
    photos: [...],               // معرض رأسي
    titleAr, titleEn,            // مسارات صور عناوين أو null للنص
    subtitle, number, verticalName, bar,
    textBlock,                   // موجود في zone 1 (غير مستخدم بقوة في app حالياً)
  }
}
```

**تفعيل منطقة جديدة (3–7):**

1. أضف مجلد صور (مثل `3/`) بملفات webp.
2. في `data.js`: `enabled: true` + كائن `detail` كامل (photos، عناوين UI إن وُجدت).
3. أبقِ `shape` / `shapeBox` / `hotspot` كما هي ما لم يتغيّر التصميم.
4. زد رقم الـ cache-bust في `index.html` عند الحاجة.

---

## طبقات المشهد (z-index تقريباً)

| طبقة | دور |
|------|-----|
| `scene__bg` | خلفية المخطط |
| `scene__itc` | دبابيس ITC |
| `zones-ring` | حلقة حول المناطق |
| `parcels` | القطع الملونة 1–7 |
| `scene__zone-fade` | تدرج علوي ملوّن عند التفاصيل |
| `hotspots` | أزرار النقر |
| `logos` / `itc-mark` | شعارات |
| `detail` | لوحة التفاصيل |
| `lang-toggle` / `back-btn` | تحكم |
| `lightbox` | عرض ملء الشاشة (z-index 200) |

حالة CSS مهمة: `.scene.is-detail` تُخفت الحلقة وشعار ITC وتبرز الـ parcel النشط.

---

## سلوك `app.js` المهم

- `renderParcels()` / `renderHotspots()` عند التحميل وتغيير اللغة.
- `openZone(zone)` يبني العناوين والمعرض وشريط الرقم وتنقل المناطق.
- `buildGallery()`: معرض دائري رأسي — عجلة فأر، سحب عمودي، أسهم، مفاتيح؛ البطاقة الأمامية ملونة والخلفية grayscale.
- `syncTitleWidths()` / `fitTextToWidth()`: محاذاة عرض العنوان الإنجليزي والوصف مع عرض العنوان العربي.
- Lightbox: أسهم، thumbs، swipe أفقي، Escape يغلق الـ lightbox أولاً ثم المنطقة.

---

## التصميم والواجهة

- خلفية فاتحة رمادية-زرقاء (`#d8dee6` / `#e8eef4`) وليست dark-mode افتراضياً.
- لوحة التفاصيل دائماً `direction: ltr` داخلياً حتى يبقى الشريط على اليمين.
- متجاوب: عند `max-width: 800px` اللوحة تصبح بعرض كامل مع تدرج داكن.
- `prefers-reduced-motion` يلغي الحركات.
- كثير من النصوص البصرية صور PNG شفافة من `as/ui/` لمطابقة التصميم، وليس نص HTML فقط.

---

## ملاحظات للمطور / الوكيل

- **مصدر الحقيقة للمناطق:** `js/data.js` فقط — لا تُرمَّز أسماء المناطق في HTML.
- الإحداثيات نسب مئوية؛ لا تستخدم بكسلات مطلقة لموضع القطع.
- أسماء ملفات كثيرة تحتوي مسافات وأحرف عربية — احترم المسارات كما هي.
- ملاحظة إملائية في الأصل: `5 LUGANO LAKR.png` و `4 MORANE LAKE.png` — لا تُعد تسمية الملف إلا مع تحديث `data.js`.
- عند تفعيل مناطق جديدة اتبع نفس نمط المعرض الرأسي + شريط الرقم + `detail__zone-nav`.
- لا تحوّل المشروع إلى React/Next ما لم يُطلب صراحة؛ البنية الثابتة مقصودة.
- تجنّب فتح الملفات عبر `file://` عند الاختبار.

---

## الحالة الحالية (آخر قراءة للكود)

- المناطق **1–7 كلها مفعّلة** مع معارض WebP في المجلدات `1/`…`7/`.
- الأوصاف والإحداثيات مأخوذة من `MASTERPLAN INTERACTIVE.psb`.
- خطوط: `fonts/Aljazeera.ttf` + `fonts/GOTHIC*.TTF`.
- عناوين مناطق 3–7 نصية (fallback) إلى أن تُصدَّر PNG عناوين مثل 1–2.
- النشر مضبوط لـ Vercel مع كاش طويل للصور وكاش يومي لـ css/js.

---

## مصدر التصميم (PSD/PSB)

- الأرشيف: `INTERACTIVE SCREEN.rar`
- الملف: `_psd_source/INTERACTIVE SCREEN/MASTERPLAN INTERACTIVE.psb` (4000×2358، ~240 طبقة)
- جرد الطبقات: `_psd_source/LAYERS.md` + `layers-summary.json`
- صور المناطق 1–7 كاملة + خطوط Aljazeera / Century Gothic داخل `_psd_source/`
- وصف منطقة 2 في الـ PSD: `7 STARS HOTEL WITH EXISTING PALACE` (يختلف عن النص الحالي في الموقع)
