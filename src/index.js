(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ArabicTextKit = factory();
})(typeof self !== 'undefined' ? self : this, function () {
'use strict';

/**
 * arabic-text-kit
 * Small, dependency-free helpers for Arabic text on the web.
 * أدوات صغيرة بدون مكتبات خارجية للتعامل مع النص العربي في الويب.
 */

const ARABIC_INDIC = '٠١٢٣٤٥٦٧٨٩';
const EASTERN_ARABIC_INDIC = '۰۱۲۳۴۵۶۷۸۹';

// Harakat (tashkeel) and tatweel ranges
// Built from code points, so no invisible marks sit inside the source.
function charClass(ranges, flags) {
  const body = ranges.map((r) => r.map((c) => String.fromCharCode(c)).join('-')).join('');
  return new RegExp('[' + body + ']', flags);
}
const TASHKEEL_RE = charClass([[0x0610, 0x061A], [0x064B, 0x065F], [0x0670], [0x06D6, 0x06DC], [0x06DF, 0x06E8], [0x06EA, 0x06ED]], 'g');
const TATWEEL_RE = /ـ/g;
const ARABIC_CHAR_RE = charClass([[0x0600, 0x06FF], [0x0750, 0x077F], [0x08A0, 0x08FF], [0xFB50, 0xFDFF], [0xFE70, 0xFEFF]]);
const LATIN_CHAR_RE = /[A-Za-zÀ-ɏ]/;

/** Remove harakat (tashkeel). إزالة التشكيل */
function removeTashkeel(text) {
  return String(text).replace(TASHKEEL_RE, '');
}

/** Remove tatweel (ـ). إزالة التطويل */
function removeTatweel(text) {
  return String(text).replace(TATWEEL_RE, '');
}

/**
 * Normalize Arabic text for search: removes tashkeel and tatweel,
 * unifies alef forms, taa marbuta, alef maqsura and hamza seats.
 * توحيد النص للبحث: يزيل التشكيل والتطويل ويوحد أشكال الألف والتاء المربوطة والياء.
 */
function normalizeArabic(text, options = {}) {
  const opts = Object.assign({ taaMarbuta: true, alefMaqsura: true, hamza: true }, options);
  let s = removeTatweel(removeTashkeel(text));
  s = s.replace(/[إأآٱ]/g, 'ا');
  if (opts.taaMarbuta) s = s.replace(/ة/g, 'ه');
  if (opts.alefMaqsura) s = s.replace(/ى/g, 'ي');
  if (opts.hamza) s = s.replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
  return s.replace(/\s+/g, ' ').trim();
}

/** Convert Arabic-Indic and Eastern digits to Western digits. تحويل الأرقام الهندية إلى أرقام عربية غربية */
function toWesternDigits(text) {
  return String(text).replace(/[٠-٩۰-۹]/g, (d) => {
    const i = ARABIC_INDIC.indexOf(d);
    return String(i !== -1 ? i : EASTERN_ARABIC_INDIC.indexOf(d));
  });
}

/** Convert Western digits to Arabic-Indic digits. تحويل الأرقام إلى الشكل الهندي */
function toArabicDigits(text) {
  return String(text).replace(/[0-9]/g, (d) => ARABIC_INDIC[Number(d)]);
}

/**
 * Detect the base direction of a string from its first strong character.
 * Returns 'rtl', 'ltr' or 'neutral'.
 * تحديد اتجاه النص من أول حرف قوي فيه.
 */
function detectDirection(text) {
  for (const ch of String(text)) {
    if (ARABIC_CHAR_RE.test(ch)) return 'rtl';
    if (LATIN_CHAR_RE.test(ch)) return 'ltr';
  }
  return 'neutral';
}

/** True if the text contains any Arabic letter. هل يحتوي النص على حروف عربية */
function hasArabic(text) {
  return ARABIC_CHAR_RE.test(String(text));
}

/**
 * Make a URL slug that keeps Arabic letters.
 * إنشاء رابط مختصر يحافظ على الحروف العربية.
 */
function slugify(text) {
  return normalizeArabic(toWesternDigits(text), { taaMarbuta: false })
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Search a list of strings with Arabic normalization.
 * بحث في قائمة نصوص مع توحيد الكتابة العربية.
 */
function arabicIncludes(haystack, needle) {
  return normalizeArabic(haystack).toLowerCase().includes(normalizeArabic(needle).toLowerCase());
}

/**
 * Estimate reading time in minutes (default 180 words/min for Arabic).
 * تقدير وقت القراءة بالدقائق.
 */
function readingTime(text, wordsPerMinute = 180) {
  const words = String(text).trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / wordsPerMinute));
}


const ONES = ['صفر', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة'];
const TENS = ['', 'عشرة', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
const HUNDREDS = ['', 'مائة', 'مئتان', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثمانمائة', 'تسعمائة'];

function below100(n) {
  if (n < 10) return ONES[n];
  if (n === 10) return 'عشرة';
  if (n === 11) return 'أحد عشر';
  if (n === 12) return 'اثنا عشر';
  if (n < 20) return ONES[n - 10] + ' عشر';
  const unit = n % 10;
  const ten = TENS[Math.floor(n / 10)];
  return unit ? ONES[unit] + ' و' + ten : ten;
}

function below1000(n) {
  const parts = [];
  const h = Math.floor(n / 100);
  const r = n % 100;
  if (h) parts.push(HUNDREDS[h]);
  if (r) parts.push(below100(r));
  return parts.join(' و');
}

// Before a counted noun, 200 drops its final nun: مئتا ألف, not مئتان ألف.
const HUNDREDS_BEFORE_NOUN = HUNDREDS.slice();
HUNDREDS_BEFORE_NOUN[2] = 'مئتا';

function scaleWords(count, forms) {
  if (count === 1) return forms.one;
  if (count === 2) return forms.two;
  const h = Math.floor(count / 100);
  const last2 = count % 100;
  // 200,000 → مئتا ألف
  if (last2 === 0) return HUNDREDS_BEFORE_NOUN[h] + ' ' + forms.one;
  // 101,000 → مائة ألف وألف, 102,000 → مائة ألف وألفان
  if (h && last2 <= 2) return scaleWords(h * 100, forms) + ' و' + scaleWords(last2, forms);
  if (last2 >= 3 && last2 <= 10) return below1000(count) + ' ' + forms.plural;
  if (last2 >= 11) return below1000(count) + ' ' + forms.accusative;
  return below1000(count) + ' ' + forms.one;
}

const THOUSAND = { one: 'ألف', two: 'ألفان', plural: 'آلاف', accusative: 'ألفًا' };
const MILLION = { one: 'مليون', two: 'مليونان', plural: 'ملايين', accusative: 'مليونًا' };

/**
 * Write a whole number in Arabic words (masculine, standard form).
 * Supports -999,999,999 to 999,999,999.
 * كتابة الرقم بالحروف العربية.
 */
function numberToArabicWords(value) {
  const n = Number(value);
  if (!Number.isInteger(n) || Math.abs(n) > 999999999) {
    throw new RangeError('numberToArabicWords supports whole numbers up to 999,999,999');
  }
  if (n === 0) return ONES[0];
  if (n < 0) return 'سالب ' + numberToArabicWords(-n);
  const millions = Math.floor(n / 1e6);
  const thousands = Math.floor((n % 1e6) / 1e3);
  const rest = n % 1e3;
  const parts = [];
  if (millions) parts.push(scaleWords(millions, MILLION));
  if (thousands) parts.push(scaleWords(thousands, THOUSAND));
  if (rest) parts.push(below1000(rest));
  return parts.join(' و');
}

return {
  removeTashkeel,
  removeTatweel,
  normalizeArabic,
  toWesternDigits,
  toArabicDigits,
  detectDirection,
  hasArabic,
  slugify,
  arabicIncludes,
  readingTime,
  numberToArabicWords,
};
});
