# arabic-text-kit

Small, dependency-free JavaScript helpers for Arabic text on the web.

أدوات JavaScript صغيرة وبدون مكتبات خارجية للتعامل مع النص العربي في مواقع الويب.

## Why | ليش

Arabic search breaks when people type أ instead of ا, or ة instead of ه, or add tashkeel. This kit makes search, links and numbers work the way Arabic readers expect.

البحث بالعربي يفشل لما الناس يكتبوا أ بدل ا، أو ة بدل ه، أو يحطوا تشكيل. هذه الأدوات تخلي البحث والروابط والأرقام تشتغل زي ما يتوقع القارئ العربي.

## Functions | الدوال

| Function | What it does | الوظيفة |
|---|---|---|
| `normalizeArabic(text)` | Removes tashkeel and tatweel, unifies alef, taa marbuta, yaa | توحيد النص للبحث |
| `removeTashkeel(text)` | Removes harakat | إزالة التشكيل |
| `removeTatweel(text)` | Removes ـ | إزالة التطويل |
| `toWesternDigits(text)` | ٢٠٢٦ → 2026 | تحويل الأرقام |
| `toArabicDigits(text)` | 2026 → ٢٠٢٦ | تحويل الأرقام |
| `detectDirection(text)` | `rtl`, `ltr` or `neutral` | تحديد الاتجاه |
| `hasArabic(text)` | true if Arabic letters exist | هل فيه عربي |
| `slugify(text)` | Arabic-friendly URL slug | رابط مختصر يحافظ على العربي |
| `arabicIncludes(a, b)` | Search that ignores spelling variants | بحث يتجاهل اختلاف الكتابة |
| `readingTime(text)` | Minutes to read | وقت القراءة بالدقائق |
| `numberToArabicWords(n)` | 1523 → ألف وخمسمائة وثلاثة وعشرون | كتابة الرقم بالحروف |

## Example | مثال

```js
const { normalizeArabic, slugify, arabicIncludes } = require('./src/index.js');

normalizeArabic('إلى مدرسةٍ');        // "الي مدرسه"
slugify('أخبار الجنوب ٢٠٢٦');         // "اخبار-الجنوب-2026"
arabicIncludes('مدينة سَبْهَا', 'سبها'); // true
```

## In the browser | في المتصفح

No build step. Load the file and use `window.ArabicTextKit`. | بدون أي تجهيز، حمّل الملف واستعمل `window.ArabicTextKit`.

```html
<script src="src/index.js"></script>
<script>
  ArabicTextKit.numberToArabicWords(2026); // "ألفان وستة وعشرون"
</script>
```

Live demo: [kodeabdo.github.io/arabic-text-kit/docs](https://kodeabdo.github.io/arabic-text-kit/docs/) | تجربة مباشرة

## Tests | الاختبارات

```bash
npm test
```

Needs Node.js 18 or newer. | يحتاج Node.js إصدار 18 أو أحدث.

## License | الرخصة

MIT
