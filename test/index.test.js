'use strict';
const test = require('node:test');
const assert = require('node:assert');
const k = require('../src/index.js');

test('removeTashkeel', () => {
  assert.strictEqual(k.removeTashkeel('مَرْحَبًا'), 'مرحبا');
});

test('removeTatweel', () => {
  assert.strictEqual(k.removeTatweel('سـلام'), 'سلام');
});

test('normalizeArabic unifies alef, taa marbuta and yaa', () => {
  assert.strictEqual(k.normalizeArabic('أحمد إلى مدرسة'), 'احمد الي مدرسه');
  assert.strictEqual(k.normalizeArabic('مكتبة', { taaMarbuta: false }), 'مكتبة');
});

test('digits both ways', () => {
  assert.strictEqual(k.toWesternDigits('٢٠٢٦ و ۱۲'), '2026 و 12');
  assert.strictEqual(k.toArabicDigits('2026'), '٢٠٢٦');
});

test('detectDirection', () => {
  assert.strictEqual(k.detectDirection('123 سبها'), 'rtl');
  assert.strictEqual(k.detectDirection('Sabha سبها'), 'ltr');
  assert.strictEqual(k.detectDirection('123 !'), 'neutral');
});

test('hasArabic', () => {
  assert.strictEqual(k.hasArabic('hello'), false);
  assert.strictEqual(k.hasArabic('hello مرحبا'), true);
});

test('slugify keeps Arabic', () => {
  assert.strictEqual(k.slugify('أخبار الجنوب ٢٠٢٦!'), 'اخبار-الجنوب-2026');
  assert.strictEqual(k.slugify('Hello World'), 'hello-world');
});

test('arabicIncludes ignores spelling variants', () => {
  assert.ok(k.arabicIncludes('مدينة سَبْهَا', 'سبها'));
  assert.ok(k.arabicIncludes('إلى الجنوب', 'الى'));
});

test('readingTime', () => {
  assert.strictEqual(k.readingTime('كلمة '.repeat(360)), 2);
  assert.strictEqual(k.readingTime(''), 1);
});

test('numberToArabicWords', () => {
  const w = k.numberToArabicWords;
  assert.strictEqual(w(0), 'صفر');
  assert.strictEqual(w(5), 'خمسة');
  assert.strictEqual(w(11), 'أحد عشر');
  assert.strictEqual(w(21), 'واحد وعشرون');
  assert.strictEqual(w(100), 'مائة');
  assert.strictEqual(w(205), 'مئتان وخمسة');
  assert.strictEqual(w(1000), 'ألف');
  assert.strictEqual(w(2026), 'ألفان وستة وعشرون');
  assert.strictEqual(w(3000), 'ثلاثة آلاف');
  assert.strictEqual(w(15000), 'خمسة عشر ألفًا');
  assert.strictEqual(w(100000), 'مائة ألف');
  assert.strictEqual(w(1000000), 'مليون');
  assert.strictEqual(w(2500000), 'مليونان وخمسمائة ألف');
  assert.strictEqual(w(-7), 'سالب سبعة');
  assert.throws(() => w(1.5), RangeError);
});

test('numberToArabicWords: hundreds of thousands and millions', () => {
  const w = k.numberToArabicWords;
  assert.strictEqual(w(200000), 'مئتا ألف');
  assert.strictEqual(w(102000), 'مائة ألف وألفان');
  assert.strictEqual(w(101000), 'مائة ألف وألف');
  assert.strictEqual(w(202000), 'مئتا ألف وألفان');
  assert.strictEqual(w(300000), 'ثلاثمائة ألف');
  assert.strictEqual(w(103000), 'مائة وثلاثة آلاف');
  assert.strictEqual(w(111000), 'مائة وأحد عشر ألفًا');
  assert.strictEqual(w(210000), 'مئتان وعشرة آلاف');
  assert.strictEqual(w(200500), 'مئتا ألف وخمسمائة');
  assert.strictEqual(w(200000000), 'مئتا مليون');
  assert.strictEqual(w(102000000), 'مائة مليون ومليونان');
  assert.strictEqual(w(2000000), 'مليونان');
  assert.strictEqual(w(200200200), 'مئتا مليون ومئتا ألف ومئتان');
});

test('works as a browser global too', () => {
  const vm = require('node:vm');
  const fs = require('node:fs');
  const path = require('node:path');
  const sandbox = { self: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/index.js'), 'utf8'), sandbox);
  assert.strictEqual(sandbox.self.ArabicTextKit.toArabicDigits('12'), '١٢');
});
