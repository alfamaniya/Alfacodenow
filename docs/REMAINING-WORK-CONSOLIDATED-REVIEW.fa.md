# گزارش جامع ممیزی فایل‌های متنی و تجمیع کارهای مانده AlfaCode

- تاریخ ممیزی: 2026-12-23
- مخزن: `alfamaniya/Alfacodenow`
- شاخه: `main`
- Commit مبنای نهایی فهرست: `07933eb5ac90b0b9be501ade38506101a3d2759c`
- دستورکار: [WO-020](../WORK-ORDERS/2026/12/WO-020.md)
- روش: فهرست‌برداری از Git tree کامل، خواندن اسناد/دستورکارها و فایل‌های سورس، بررسی پیکربندی و تست‌ها، تطبیق ادعاهای مستندات با وضعیت فعلی فایل‌ها و سوابق CI.

## 1. خلاصه مدیریتی

در Git tree شاخه main تعداد 184 فایل وجود داشت. با تعریف «فایل متنی» به‌عنوان فایل قابل‌خواندن متنی، شامل پسوندهای متداول متنی و فایل‌های بدون پسوند متنیِ `.gitignore` و `.gitkeep`، تعداد **98 فایل متنی** شناسایی شد. 86 فایل تصویری PNG موجود در پوشه شواهد، باینری تصویری‌اند و در فهرست فایل‌های متنی قرار نگرفتند؛ مسیرهای آن‌ها در بخش محدودیت‌ها توضیح داده شده است.

نتیجه بررسی کارهای مانده:

1. **کارهای فعال تأییدشده:** WO-005، WO-008، WO-009، WO-010، WO-011، WO-015 و WO-019 در ACTIVE و وضعیت Verification هستند. WO-020 همین ممیزی است.
2. **کارهای باقیمانده واقعی و تکرارشونده:** عمدتاً آزمون دستی مرورگر/سیستم‌عامل، تکمیل E2E برای جزئیات تعامل، بازبینی انسانی تصاویر، و ثبت baseline/evidence دائمی است؛ نه نقص پیاده‌سازی اثبات‌شده.
3. **شکاف مهم مستندات:** `docs/PROJECT-CAPABILITIES-AND-ROADMAP.md` و `docs/architecture/ACTIONS.md` هنوز به baseline قدیمی 2026-12-20 متکی‌اند و چند قابلیت پیاده‌سازی‌شده را «Placeholder/پیاده‌سازی‌نشده» می‌نامند.
4. **شکاف پوشش تست جاری:** فایل `tests/e2e/support/core-suite.js` اکنون تست‌های live برای Completion و Emmet دارد، اما این تغییرات پس از آخرین CI Playwright ثبت‌شده در WO-015 به آن فایل افزوده شده‌اند. مقایسه Commitها نشان می‌دهد فایل تست نسبت به commit تست‌شده `252feb313f7efc87981d8190742f630860be1800` تغییر کرده است؛ بنابراین وجود تست در سورس، به‌تنهایی اثبات اجرای موفق آن در CI نیست.
5. **محدودیت QA بصری:** Playwright فعلی تست‌های عملکردی دارد، اما baseline تأییدشده با `toHaveScreenshot` و PNGهای دائمیِ تأییدشده انسانی هنوز ثبت نشده‌اند. این موضوع در WO-015 و PLAYWRIGHT.md صریح است.
6. **گزارش‌های قدیمی Copilot Visual QA:** WO-012 و WO-013 لغو شده‌اند و مهارت‌های Copilot بازنشسته‌اند؛ فایل‌های گزارش/کاتالوگ تاریخی هنوز در مخزن‌اند و نباید به‌عنوان دستور فعال Copilot تلقی شوند.

هیچ تغییر سورس یا UI در این ممیزی انجام نشده است. تنها تغییرات این نوبت، ثبت WO-020 و تهیه همین گزارش است.

## 2. تعریف دامنه و فهرست کامل فایل‌های متنی

### 2.1 قاعده شمول

فهرست از Git tree بازگشتی شاخه main ساخته شد. پسوندهای مشمول: `.md`, `.txt`, `.json`, `.yml`, `.yaml`, `.html`, `.css`, `.js`, `.mjs`, `.cjs`, `.ts`, `.tsx`, `.xml`, `.svg`, `.sh`. همچنین `.gitignore` و شش فایل خالی `.gitkeep` به‌دلیل محتوای متنی/نشانگر متنی افزوده شدند. فایل‌های PNG باینری هستند و فایل متنی محسوب نشدند.

### 2.2 فهرست کامل 98 فایل متنی

#### ریشه، راهنما و Workflowها (7 فایل)
1. `.gitignore`
2. `AGENTS.md`
3. `README.md`
4. `.github/workflows/build.yml`
5. `.github/workflows/email-standalone.yml`
6. `.github/workflows/playwright.yml`
7. `index.html`

#### Work Orders و شاخص‌ها (23 فایل)
8. `WORK-ORDERS/README.md`
9. `WORK-ORDERS/ACTIVE.md`
10. `WORK-ORDERS/ARCHIVE.md`
11. `WORK-ORDERS/2026/12/WO-001.md`
12. `WORK-ORDERS/2026/12/WO-002.md`
13. `WORK-ORDERS/2026/12/WO-003.md`
14. `WORK-ORDERS/2026/12/WO-004.md`
15. `WORK-ORDERS/2026/12/WO-005.md`
16. `WORK-ORDERS/2026/12/WO-006.md`
17. `WORK-ORDERS/2026/12/WO-007.md`
18. `WORK-ORDERS/2026/12/WO-008.md`
19. `WORK-ORDERS/2026/12/WO-009.md`
20. `WORK-ORDERS/2026/12/WO-010.md`
21. `WORK-ORDERS/2026/12/WO-011.md`
22. `WORK-ORDERS/2026/12/WO-012.md`
23. `WORK-ORDERS/2026/12/WO-013.md`
24. `WORK-ORDERS/2026/12/WO-014.md`
25. `WORK-ORDERS/2026/12/WO-015.md`
26. `WORK-ORDERS/2026/12/WO-016.md`
27. `WORK-ORDERS/2026/12/WO-017.md`
28. `WORK-ORDERS/2026/12/WO-018.md`
29. `WORK-ORDERS/2026/12/WO-019.md`
30. `WORK-ORDERS/2026/12/WO-020.md`

#### تنظیمات، اسکریپت‌ها و تست‌های ریشه (9 فایل)
31. `package.json`
32. `package-lock.json`
33. `playwright.config.mjs`
34. `scripts/build-components.mjs`
35. `scripts/build.mjs`
36. `scripts/prepare-email-parts.mjs`
37. `scripts/serve-test.mjs`
38. `scripts/test-actions.mjs`
39. `src/app-shell.html`

#### مستندات محصول، معماری، بازبینی و QA (14 فایل)
40. `docs/CODEMIRROR-CAPABILITIES-AND-PRIORITY.fa.md`
41. `docs/CODEMIRROR-KEYBOARD-SHORTCUTS.md`
42. `docs/NEXT-STEPS-AND-FEATURE-REQUIREMENTS.fa.md`
43. `docs/NEXT-STEPS-AND-FEATURE-REQUIREMENTS.md`
44. `docs/PROJECT-CAPABILITIES-AND-ROADMAP.md`
45. `docs/architecture/ACTIONS.md`
46. `docs/code-review/CONSOLIDATED-REVIEW.md`
47. `docs/code-review/README.md`
48. `docs/qa/ALFACODE-TEST-CATALOG.md`
49. `docs/qa/ALFACODE-VISUAL-QA-PROGRESS.md`
50. `docs/qa/ALFACODE-VISUAL-TEST-REPORT.md`
51. `docs/qa/COPILOT-PLAYWRIGHT-IMPLEMENTATION-REPORT.md`
52. `docs/qa/PLAYWRIGHT.md`
53. `docs/qa/evidence/README.md`

#### Generated web/standalone outputs (5 فایل)
54. `assets/app.css`
55. `assets/app.js`
56. `assets/codemirror.css`
57. `assets/codemirror.js`
58. `dist/Alfa-Code-standalone.html`

#### اجزای HTML و UI در src (8 فایل)
59. `src/code-preview/index.html`
60. `src/editor/index.html`
61. `src/footer/index.html`
62. `src/header/index.html`
63. `src/left-menu/index.html`
64. `src/right-menu/index.html`
65. `src/settings/index.html`
66. `src/tools/index.html`

#### ماژول‌های CodeMirror (12 فایل)
67. `src/editors/codemirror/completions/css.mjs`
68. `src/editors/codemirror/completions/html.mjs`
69. `src/editors/codemirror/completions/javascript.mjs`
70. `src/editors/codemirror/completions/snippets.mjs`
71. `src/editors/codemirror/diagnostics.mjs`
72. `src/editors/codemirror/editor-settings.mjs`
73. `src/editors/codemirror/emmet.mjs`
74. `src/editors/codemirror/formatter.mjs`
75. `src/editors/codemirror/index.js`
76. `src/editors/codemirror/light-syntax-theme.mjs`
77. `src/editors/codemirror/style-diagnostics.mjs`
78. `src/editors/codemirror/styles.css`

#### منطق برنامه و اکشن‌ها (9 فایل)
79. `src/editors/editor-manager.js`
80. `src/scripts/actions/editor-actions.js`
81. `src/scripts/actions/file-actions.js`
82. `src/scripts/actions/index.js`
83. `src/scripts/actions/project-actions.js`
84. `src/scripts/actions/settings-actions.js`
85. `src/scripts/actions/ui-actions.js`
86. `src/scripts/editor.js`
87. `src/scripts/ui-interactions.js`

#### تست‌های E2E (3 فایل)
88. `tests/e2e/standalone/app.standalone.spec.js`
89. `tests/e2e/support/core-suite.js`
90. `tests/e2e/web/app.web.spec.js`

#### فایل‌های CSS سراسری (2 فایل)
91. `src/styles/app.css`
92. `src/styles/tokens/colors.css`

#### نشانگرهای پوشه‌های source (6 فایل)
93. `src/code-preview/.gitkeep`
94. `src/editor/.gitkeep`
95. `src/footer/.gitkeep`
96. `src/header/.gitkeep`
97. `src/left-menu/.gitkeep`
98. `src/right-menu/.gitkeep`

### 2.3 فایل‌های خارج از فهرست متنی

- **خروجی همین ممیزی:** فایل `docs/REMAINING-WORK-CONSOLIDATED-REVIEW.fa.md` پس از snapshot مبنا ساخته شده و عمداً جزو ورودی‌های 98تایی نیست تا گزارش خودش را به‌عنوان منبع اولیه بررسی نکند. در tree پس از ثبت گزارش، این فایل به‌عنوان فایل متنی شماره 99 اضافه شده است؛ بنابراین تعداد فعلی با احتساب خروجی ممیزی 99 فایل متنی است.

- 86 فایل PNG در `docs/qa/evidence/**`: تصاویر شواهد بصری هستند، نه متن. خود مسیرها در Git tree موجودند؛ محتوای تصویری آن‌ها در ممیزی متنی خط‌به‌خط بررسی نمی‌شود.
- فایل باینری دیگری در tree مشاهده نشد.
- فایل‌های `.gitkeep` محتوای خالی/نشانگر پوشه دارند؛ وضعیت آن‌ها «انجام‌شده/بدون کار مانده» است.

## 3. بررسی فایل‌به‌فایل و وضعیت هر سند

### 3.1 سیاست، راهنما و CI

| فایل | هدف و وضعیت | مانده، تصمیم، وابستگی و ارجاع |
|---|---|---|
| `AGENTS.md` | مرجع الزام‌آور کار هوش مصنوعی؛ انجام‌شده و جاری | ثبت WO قبل از تغییر، خواندن main، تست و CI، حفظ سابقه و منع ادعای بدون شاهد. وابسته به WORK-ORDERS. بخش‌های 1 تا 8. |
| `README.md` | راهنمای ساخت، خروجی‌ها و اجرای Playwright؛ انجام‌شده | نصب با `npm ci`، Build و دستورات E2E مستند شده‌اند. Baseline بصری باید طبق docs/qa/PLAYWRIGHT.md با تأیید انسانی مدیریت شود. بخش‌های Build و Playwright E2E tests. |
| `.gitignore` | جلوگیری از ورود فایل‌های موقت/وابستگی؛ انجام‌شده | کار مانده‌ای در خود فایل مشخص نشد؛ فقط 43 بایت متن دارد. |
| `.github/workflows/build.yml` | Build validation؛ انجام‌شده | `npm ci`، build Web/Standalone و `scripts/test-actions.mjs` را اجرا می‌کند. مرجع: کل فایل. |
| `.github/workflows/email-standalone.yml` | ساخت Standalone و ارسال ایمیل با تأیید صریح workflow؛ انجام‌شده | به `scripts/prepare-email-parts.mjs` وابسته است؛ در این ممیزی نقص یا کار باز صریح در workflow دیده نشد. |
| `.github/workflows/playwright.yml` | اجرای E2E دو target و آپلود artifact؛ انجام‌شده، اما پوشش نیازمند گسترش/اجرای مجدد | روی تغییرات مسیرهای مرتبط یا dispatch اجرا می‌شود؛ CI host کاملاً offline نیست، فقط درخواست‌های خارجی مرورگر Standalone مسدود می‌شوند. مرجع: workflow و docs/qa/PLAYWRIGHT.md بخش CI. |
| `package.json` | نسخه، dependencyها و scriptها؛ انجام‌شده | Playwright فقط devDependency است؛ `test:e2e` و scriptهای انتخاب target تعریف شده‌اند. تغییر dependency نیازمند lockfile هماهنگ است. |
| `package-lock.json` | تثبیت dependency tree؛ انجام‌شده | کار مانده مستقل ندارد؛ هر تغییر package.json باید با lockfile و `npm ci` تأیید شود. |
| `playwright.config.mjs` | پیکربندی پروژه‌های Chromium Web و Standalone؛ انجام‌شده | baseline config وجود دارد، اما وجود تنظیم `toHaveScreenshot` به معنی baseline پذیرفته‌شده نیست. مرجع: کل فایل؛ docs/qa/PLAYWRIGHT.md بخش Evidence. |
| `scripts/build.mjs` | تولید Web/Standalone و metadata؛ انجام‌شده | Build باید با `--once` و CI بررسی شود؛ generated outputs باید با سورس هماهنگ بمانند. |
| `scripts/build-components.mjs` | ترکیب اجزای ماژولار HTML؛ انجام‌شده | وابسته به اجزای src؛ کار باز صریحی در فایل مشخص نشد. |
| `scripts/prepare-email-parts.mjs` | تقسیم Standalone برای workflow ایمیل؛ انجام‌شده | وابسته به خروجی Standalone؛ کار باز صریحی در فایل مشخص نشد. |
| `scripts/serve-test.mjs` | سرور محلی محدود به loopback برای E2E؛ انجام‌شده | فقط ورودی/assetها و Standalone را سرو می‌کند؛ وابسته به Playwright config. |
| `scripts/test-actions.mjs` | تست‌های قراردادی Action و regressionهای سورس؛ انجام‌شده | شامل تست‌های گسترده ساختاری است؛ جای تست واقعی مرورگر و دستگاه را نمی‌گیرد. |
| `index.html` | خروجی HTML ورودی Web؛ generated، وضعیت وابسته به build | فایل خروجی است؛ تغییر مستقیم آن نباید جای تغییر src را بگیرد. |

### 3.2 Work Orders و وضعیت رسمی

منبع اصلی وضعیت جاری `WORK-ORDERS/ACTIVE.md` و `WORK-ORDERS/ARCHIVE.md` است؛ سوابق مستقل هر مورد در مسیر همان WO نگهداری می‌شود.

| فایل | هدف / وضعیت کلی | کار مانده صریح، تصمیم‌ها، وابستگی‌ها و ارجاع |
|---|---|---|
| WO-001 | اصول AI در ریشه؛ انجام‌شده | هیچ مانده‌ای ندارد؛ CI/build در سابقه ثبت شده. |
| WO-002 | دکمه بستن Search و رفع هم‌پوشانی؛ انجام‌شده | تاریخچه اصلاحات Search و آزمون‌ها حفظ شده؛ برای رفتار جدید Search به source فعلی و Playwright رجوع شود. |
| WO-003 | ارسال فایل کد تک‌فایلی به‌صورت BIN؛ انجام‌شده | مورد باز صریحی در وضعیت نهایی ثبت نشده. |
| WO-004 | Reset/Undo/Redo هماهنگ سه تب؛ انجام‌شده و بایگانی‌شده | با تأیید کاربر مبنی بر بازیابی سه تب با یک Undo/Redo بسته شده است. هر ارجاع قدیمی که آن را هنوز Verification می‌داند منسوخ است. |
| WO-005 | مستندسازی میان‌برهای CodeMirror؛ Verification | مانده: تست فیزیکی میان‌برها در مرورگر و سیستم‌عامل هدف. منبع: WO-005، بخش Acceptance criteria و Remaining، خطوط 15–25 و 43–54؛ docs/CODEMIRROR-KEYBOARD-SHORTCUTS.md بخش Platform notation و Notes and verification. |
| WO-006 | Syntax Diagnostics؛ انجام‌شده و بایگانی‌شده | مورد پیاده‌سازی در وضعیت نهایی بسته شده؛ Tooltip/نمایش واقعی اگر در WOهای theme به آن ارجاع شده، جداگانه بررسی شود. |
| WO-007 | Style/Quality Lint؛ انجام‌شده و بایگانی‌شده | تست‌های ruleها در سوابق ثبت شده‌اند؛ این وضعیت به معنی پوشش کامل استاندارد زبان نیست. |
| WO-008 | Format Document؛ Verification | تست‌های E2E HTML/CSS/JS و JS Undo/Redo در suite وجود دارد. مانده‌های WO: تست ایمنی ورودی نامعتبر، عدم تغییر تاریخچه تب‌های غیرفعال، Preview/Undo/Redo و Standalone به‌صورت پذیرش کامل. منبع: WO-008، خطوط 102–118؛ core-suite.js تست‌های FMT در خط 145 و بخش JS format در خطوط 135 به بعد. |
| WO-009 | Completion Sources و Snippets؛ Verification | سورس و تست E2E برای نمایش Snippet، پذیرش Enter و Browser API وجود دارد. مانده: Tab/Shift+Tab واقعی برای placeholderها، تمام Contextهای زبان، رفتار popup و Standalone در مرورگر. منبع: WO-009، خطوط 93–95؛ core-suite.js، تست CMP-001/002/003 در خط 187 و CMP-004 در خط 204. |
| WO-010 | تنظیمات عمومی و Light/Dark؛ Verification | چهار تنظیم global و persistence پیاده‌سازی شده‌اند. مانده: interaction stateها، تنظیمات در همه تب‌ها، Reset/history independence، contrast/hover/focus/placeholder/selection/disabled و تأیید انسانی رنگ‌های syntax در مرورگر. منبع: WO-010، amendmentهای Light/Dark و Light syntax contrast؛ موارد [!] آن. |
| WO-011 | Emmet HTML/CSS؛ Verification | Source-level و E2E برای expansion HTML/CSS و عدم عملکرد در JS وجود دارد. مانده: context guard در رشته/comment/attribute و عدم تداخل Tab/Undo/Preview در مرورگر و Standalone. منبع: WO-011، Final implementation and verification، خطوط 114–158. |
| WO-012 | مهارت قدیمی Copilot Visual QA؛ لغوشده | حذف فیزیکی ممنوع و سابقه حفظ شده است. هیچ اجرای جدیدی نباید از این پرونده/مهارت بازنشسته‌شده نتیجه گرفته شود. منبع: WO-012، وضعیت Cancelled و ARCHIVE. |
| WO-013 | Runner قدیمی Copilot Visual QA؛ لغوشده | همانند WO-012؛ پرونده تاریخی باقی است، نه کار فعال. |
| WO-014 | اصلاح Build cross-platform؛ انجام‌شده | راه‌حل نهایی در build script و CI ثبت شده؛ خطای تاریخی ELF به‌عنوان سابقه نگهداری شود. |
| WO-015 | Playwright Web/Standalone؛ Verification | مانده: baselineهای screenshot تأییدشده، `toHaveScreenshot`، PNGهای دائمی در docs/qa/evidence و پیوند در گزارش append-only، تأیید انسانی layout/Preview، و اجرای مجدد CI برای تغییرات جدید core-suite. محدودیت: فقط Chromium؛ شبکه میزبان CI قطع نیست. منبع: WO-015، بخش Remaining verification and limitations، خطوط 215–229 و artifact review خطوط 232–260. |
| WO-016 | پاکسازی Copilot/VS Code و یک گزارش؛ انجام‌شده | فایل‌های کمکی VS Code حذف شده‌اند؛ گزارش نهایی Copilot حفظ شده است. |
| WO-017 | چیدمان عمودی Editor/Preview در موبایل؛ انجام‌شده | E2E و تصاویر Web/Standalone در 390×844 تأیید شده‌اند. |
| WO-018 | دسترسی Preview به پایین فوتر در موبایل؛ انجام‌شده | E2E در 390×844 و 390×667 و تصاویر هر دو target تأیید شده‌اند. |
| WO-019 | جمع‌بندی و تکمیل Verificationهای قبلی؛ Verification | مانده‌های آن با WO-005/008/009/010/011/015 هم‌پوشان‌اند. لازم است پس از اجرای تست‌های جدید، وضعیت این WO و WOهای مربوطه همگام شوند. منبع: WO-019، Acceptance criteria و Verification review. |
| WO-020 | ممیزی متن‌ها و تجمیع کارهای مانده؛ در جریان | همین گزارش خروجی آن است؛ پس از read-back و CI باید وضعیت گزارش/معیارها ثبت شود. |

**وابستگی‌های مشترک:** WO-005، WO-008، WO-009، WO-010 و WO-011 برای تکمیل نهایی به محیط واقعی مرورگر/صفحه Standalone و/یا تأیید انسانی وابسته‌اند. WO-015 به شواهد تصویری دائمی و تصمیم انسانی درباره baseline نیاز دارد. این‌ها تکرارهای یک موضوع نیستند: هر WO رفتار مجزایی را پوشش می‌دهد؛ فقط نیاز به اجرای مرورگر و تأیید انسانی مشترک است.

### 3.3 مستندات محصول و معماری

| فایل | هدف و وضعیت | کار مانده / محدودیت / ارجاع |
|---|---|---|
| `docs/CODEMIRROR-CAPABILITIES-AND-PRIORITY.fa.md` | نقشه قابلیت CodeMirror؛ بخشی به‌روز، بخشی تاریخی | بخش 5 و 8 مراحل/قابلیت‌ها را توضیح می‌دهد؛ بخش 8 خطوط 564–580 وضعیت WO-010/011 را می‌گوید تست دستی باقی است. جمع‌بندی خط 672 هنوز می‌گوید گام بعدی Emmet است و WO-004 را Verification می‌داند؛ این‌ها با WO-004 Completed و WO-011 پیاده‌سازی‌شده ناسازگار و قدیمی‌اند. |
| `docs/CODEMIRROR-KEYBOARD-SHORTCUTS.md` | مرجع میان‌برهای فعال؛ انجام‌شده به‌عنوان مستند | بخش Platform notation و Notes and verification تصریح می‌کند مرورگر/OS/keyboard layout ممکن است کلیدها را intercept کند و تست فیزیکی همه پلتفرم‌ها انجام نشده. Search فقط سند فعال را جست‌وجو می‌کند؛ Cross-tab Search در این keymap نیست. |
| `docs/NEXT-STEPS-AND-FEATURE-REQUIREMENTS.md` | برنامه تفصیلی محصول با baseline 2026-12-20؛ تاریخی/نیازمند تطبیق | مراحل Undo/Redo، Search، Settings و مراحل پایه با وضعیت فعلی چندین WO اجرا شده‌اند؛ نباید تمام چک‌لیست آن به‌عنوان backlog امروز تلقی شود. بخش 4، مراحل 1–10؛ بخش 6 Definition of done؛ بخش 8 First task. |
| `docs/NEXT-STEPS-AND-FEATURE-REQUIREMENTS.fa.md` | نسخه فارسی سند بالا؛ تاریخی/نیازمند تطبیق | همان ریسک نسخه انگلیسی؛ باید بعداً با یک مرجع واحد به‌روزرسانی شود تا اختلاف دو زبان زیاد نشود. بخش‌های 4 تا 8. |
| `docs/PROJECT-CAPABILITIES-AND-ROADMAP.md` | فهرست قابلیت‌ها و roadmap با baseline 2026-12-20؛ منسوخ در بخش‌هایی | صریحاً در خط 76 Settings را Placeholder می‌خواند و در بخش 2 خطوط 86–100 Undo/Redo/Reset/Search/Settings را بدون handler می‌داند؛ این موارد با WO-004 و WO-010 و سورس فعلی ناسازگارند. بخش 4 خطوط 224–231 نیز Settings را پیاده‌سازی‌نشده می‌داند. نیازمند بازبینی و به‌روزرسانی است، نه اجرای کورکورانه roadmap. |
| `docs/architecture/ACTIONS.md` | قرارداد Action Registry؛ بخشی معتبر، بخشی baseline قدیمی | قرارداد registry و تفکیک مسئولیت‌ها مفید است. اما بخش Registered actions/Migration status و خط 111 درباره خالی‌بودن settings و انجام‌نشدن preferenceها باید با `src/scripts/actions/settings-actions.js` و WO-010 تطبیق داده شود. ممکن است گروه registry خالی باشد، درحالی‌که عملیات تنظیمات در ماژول مستقل کار می‌کند؛ این دو گزاره یکسان نیستند. |
| `docs/code-review/CONSOLIDATED-REVIEW.md` | گزارش تجمیعی ایرادهای قدیمی؛ نیازمند re-audit | بخش «موارد شناخته‌شده» خطوط 523–529، موضوعات 10 و 17 را باز می‌گذارد: Base URL منابع نسبی Preview و threat model امنیت iframe. یافته 32 خطوط 560–580 درباره جهت کلیدهای Sidebar سمت راست می‌گوید آزمون تعاملی باقی است. بخش نتیجه اصلاح 27–31 خطوط 582–604، اصلاح کد را ثبت می‌کند اما آزمون مرورگر واقعی Import/Fragment/Resize را باز می‌گذارد. این موارد در WOهای فعال فعلی نیامده‌اند و باید پیش از افزودن به backlog با سورس فعلی دوباره بررسی شوند. |
| `docs/code-review/README.md` | قواعد ثبت ایراد؛ انجام‌شده | هر ایراد باید بازتولیدپذیر باشد؛ اصلاح فقط با درخواست/تأیید صریح. مسیرهای issues/fixes/review-notes صرفاً ساختار پیشنهادی‌اند. |
| `docs/qa/ALFACODE-TEST-CATALOG.md` | کاتالوگ Visual QA؛ تاریخی/قابل استفاده فقط به‌عنوان مرجع | 195 سناریو و 379 target execution در checkpoint فعلی گزارش شده‌اند. سربرگ هنوز به WO-012 و مسیر Skill قدیمی ارجاع می‌دهد؛ WO-012/013 لغو و مهارت‌ها بازنشسته‌اند. کاتالوگ سناریوها می‌تواند مرجع تاریخی/تست باقی بماند، اما مسیر skill نباید اجرا یا بازسازی شود. بخش 24/25 درباره مرز پوشش و نگهداری. |
| `docs/qa/ALFACODE-VISUAL-QA-PROGRESS.md` | checkpoint پیشرفت QA؛ جاری با یک نکته تاریخی | بخش Current cursor خطوط 8–33: 50 PASS، 329 NOT RUN، 195 scenario، 379 اجرا، cursor بعدی HDR-002 WEB. بخش Reconciliation خطوط 35–39 توضیح می‌دهد عدد 48+331 مربوط به summary تاریخی است و متن‌های 361/377 stale هستند. این اعداد را نباید با هم جمع یا جایگزین کرد. |
| `docs/qa/ALFACODE-VISUAL-TEST-REPORT.md` | گزارش append-only اجرای بصری؛ تاریخی/در حال پیشرفت | آخرین batch خطوط 446–518 فقط دو اجرای HDR-001 را PASS ثبت می‌کند؛ اجرای بعدی طبق checkpoint HDR-002 WEB است. گزارش‌های قدیمی را حذف یا overwrite نکن. فایل‌ها/تصاویر باید با evidence policy تطبیق داشته باشند. |
| `docs/qa/COPILOT-PLAYWRIGHT-IMPLEMENTATION-REPORT.md` | گزارش تاریخی ساخت Playwright؛ بخشی منسوخ | بخش Current limitations خطوط 39–43 می‌گوید smoke tests هنوز Undo/Redo/Search/Format/Settings/Preview/persistence و viewport matrix را پوشش نمی‌دهند. این ادعا با suite فعلی و PLAYWRIGHT.md/WO-015 توسعه‌یافته ناسازگار است؛ گزارش باید به‌عنوان گزارش زمان پیاده‌سازی خوانده شود، نه وضعیت امروز. |
| `docs/qa/PLAYWRIGHT.md` | راهنمای Playwright؛ نسبتاً جاری اما نیازمند sync | بخش Current coverage خطوط 60–80 هنوز Completion و Emmet را در فهرست قابلیت‌های تست‌شده ذکر نمی‌کند؛ درحالی‌که core-suite فعلی در خطوط تست CMP و EMM دارد. این تست‌ها پس از آخرین اجرای تأییدشده اضافه شده‌اند و هنوز باید CI شوند. بخش Evidence lines 92–108 می‌گوید baseline تأییدشده وجود ندارد. |
| `docs/qa/evidence/README.md` | سیاست PNGهای دائمی؛ جاری | هر PNG باید بازگشایی/اعتبارسنجی و از گزارش append-only پیوند داده شود؛ PASS بدون evidence کامل مجاز نیست. این سیاست وابستگی اصلی WO-015 است. |

### 3.4 فایل‌های سورس، تست و generated outputs

برای فایل‌های اجرایی، وضعیت «انجام‌شده» در جدول به معنی وجود/استفاده در معماری فعلی و نبودن یک TODO صریح در خود فایل است؛ به معنی تست کامل همه رفتارهای فایل نیست. کارهای بازِ قابل انتساب به این فایل‌ها در بخش 4 به WO مربوطه ارجاع شده‌اند.

| فایل | هدف / وضعیت | کار مانده، تصمیم یا وابستگی |
|---|---|---|
| `src/app-shell.html` | پوسته برنامه و pre-paint theme؛ انجام‌شده | به tokenهای رنگ و تنظیمات ذخیره‌شده وابسته است؛ تعاملات theme در WO-010 هنوز human verification دارد. |
| `src/code-preview/index.html` | جزء Preview؛ انجام‌شده | Preview runtime/error behavior وابسته به editor-actions؛ threat model و Base URL موارد code review نیازمند re-audit هستند. |
| `src/editor/index.html` | markup و CSS ناحیه Editor/Search؛ انجام‌شده | Search/Format/Emmet و responsive sizing به تست E2E و دستی وابسته‌اند؛ layout بدون مجوز تغییر نکند. |
| `src/header/index.html` | Header controls و navigation؛ انجام‌شده | میان‌برهای فیزیکی و رفتار UI در viewportها بخشی از QA هستند. |
| `src/footer/index.html` | Footer ثابت و build metadata؛ انجام‌شده | موبایل/fixed-footer در WO-018 تأیید شده؛ هر تغییر باید regression را حفظ کند. |
| `src/left-menu/index.html` | منوی چپ؛ انجام‌شده | رفتار Sidebar و keyboard/ARIA در code review قدیمی نیازمند re-audit است، نه نقص قطعی. |
| `src/right-menu/index.html` | منوی راست؛ انجام‌شده | همان مورد؛ اندازه/جهت کلیدهای resize در گزارش code review موضوع 32 مطرح شده و نیازمند آزمون فعلی است. |
| `src/settings/index.html` | کنترل‌های چهار تنظیم global؛ انجام‌شده | خود کنترل‌ها پیاده‌سازی شده‌اند؛ تست همه ترکیب‌ها و حالت‌ها در WO-010 باقی است. |
| `src/tools/index.html` | نوار ابزار؛ انجام‌شده | بعضی قابلیت‌های Preview/Share در roadmap قدیمی نام برده شده‌اند؛ وضعیت هر کنترل باید با handler فعلی سنجیده شود، نه از سند قدیمی فرض شود. |
| `src/styles/app.css` | layout و responsive styling؛ انجام‌شده | موبایل 390×844 و 390×667 در WO-017/018 پوشش یافته؛ viewportهای دیگر و visual review در QA باقی است. |
| `src/styles/tokens/colors.css` | palette مرکزی Light/Dark؛ انجام‌شده | contrastهای اصلی اندازه‌گیری شده‌اند؛ حالت‌های hover/focus/selection/disabled و syntax در WO-010 بررسی انسانی می‌خواهند. |
| `src/editors/codemirror/completions/css.mjs` | completion/snippetهای CSS؛ انجام‌شده | live popup و placeholder navigation باید در E2E جاری اجرا و سپس دستی بررسی شود؛ WO-009. |
| `src/editors/codemirror/completions/html.mjs` | completion/snippetهای HTML؛ انجام‌شده | همان مورد WO-009. |
| `src/editors/codemirror/completions/javascript.mjs` | JS snippets و Browser API completions؛ انجام‌شده | receiver/context filtering و popup واقعی در مرورگر؛ WO-009. |
| `src/editors/codemirror/completions/snippets.mjs` | helper مشترک snippetها؛ انجام‌شده | Tab/Shift+Tab در live snippet و خروج از snippet نیازمند تست مرورگر؛ WO-009. |
| `src/editors/codemirror/diagnostics.mjs` | Syntax Diagnostics؛ انجام‌شده | tooltip/hover در themeها هنوز تأیید انسانی می‌خواهد؛ WO-010. |
| `src/editors/codemirror/style-diagnostics.mjs` | Style Lint rules؛ انجام‌شده | محدودیت پوشش ruleها باید در docs باقی بماند؛ این Lint معادل analyzer کامل نیست. |
| `src/editors/codemirror/editor-settings.mjs` | مدل/Compartments تنظیمات؛ انجام‌شده | propagation/persistence و استقلال از history باید در همه تب‌ها تأیید شود؛ WO-010. |
| `src/editors/codemirror/emmet.mjs` | Emmet context guard و expansion؛ انجام‌شده | تست زنده HTML/CSS/JS و جلوگیری در string/comment/attribute و عدم تداخل Tab؛ WO-011. |
| `src/editors/codemirror/formatter.mjs` | Prettier محلی و format transaction؛ انجام‌شده | invalid input و inactive-tab history isolation و Standalone؛ WO-008. |
| `src/editors/codemirror/index.js` | پیکربندی CodeMirror و اتصال افزونه‌ها؛ انجام‌شده | هر تغییر باید buffer source-of-truth و synchronization را حفظ کند؛ تست‌های مربوط در WO-008/009/010/011. |
| `src/editors/codemirror/light-syntax-theme.mjs` | رنگ معنایی syntax در Light؛ انجام‌شده | visual review نمونه HTML/CSS/JS در Light/Dark هنوز لازم است؛ WO-010. |
| `src/editors/codemirror/styles.css` | CSS اختصاصی CodeMirror؛ انجام‌شده | کار مانده مستقل صریحی ندارد؛ وابسته به tokenها و editor DOM. |
| `src/editors/editor-manager.js` | ساخت/مدیریت سه editor و buffer sync؛ انجام‌شده | استقلال history و sync تب‌های غیرفعال در Format/Reset باید حفظ شود؛ WO-004/008. |
| `src/scripts/actions/editor-actions.js` | Buffer، Preview، Paste/Import و persistence؛ انجام‌شده | موارد Import/Preview در code review قدیمی نیازمند re-audit؛ هیچ نقصی صرفاً از گزارش تاریخی قطعی تلقی نشود. |
| `src/scripts/actions/file-actions.js` | FileReader، validation و import events؛ انجام‌شده | سناریوهای واقعی file import و خطاها در کاتالوگ QA هستند؛ وضعیت اجرایی‌شان جداگانه باید بررسی شود. |
| `src/scripts/actions/index.js` | registry و action group setup؛ انجام‌شده | با docs/architecture/ACTIONS.md تطبیق داده شود؛ ادعای خالی‌بودن گروه settings باید دقیقاً از registry خوانده شود. |
| `src/scripts/actions/project-actions.js` | عملیات سطح پروژه؛ موجود اما محدود | project lifecycle خالی/محدود در ACTIONS.md ذکر شده؛ Reset فعلی در editor/ui layer وجود دارد، پس «project group خالی» مساوی نبودن Reset نیست. |
| `src/scripts/actions/settings-actions.js` | خواندن/ذخیره/اعمال settings؛ انجام‌شده | تنظیمات پیاده‌سازی شده‌اند، هرچند ممکن است action registry group مجزا هنوز خالی باشد. WO-010. |
| `src/scripts/actions/ui-actions.js` | tabs, navigation, sidebar, resize, responsive interactions؛ انجام‌شده | تعاملات واقعی keyboard/viewport و Sidebar right key direction از گزارش قدیمی نیازمند re-audit است. |
| `src/scripts/editor.js` | DOM bridge برای Editor؛ انجام‌شده | طبق ACTIONS.md عمداً bridge باریک باقی می‌ماند؛ منطق کسب‌وکار نباید به آن برگردد. |
| `src/scripts/ui-interactions.js` | ورودی سازگاری build؛ انجام‌شده | فایل عمداً entry point سازگار با build و بدون controller logic است. |
| `scripts/test-actions.mjs` | regression/contract tests؛ انجام‌شده | تست ساختاری به‌تنهایی جای E2E و keyboard/device QA را نمی‌گیرد. |
| `tests/e2e/support/core-suite.js` | suite مشترک E2E؛ در حال گسترش | اکنون CMP-001/002/003، CMP-004 و EMM-001/002 را دارد؛ نسبت به آخرین Playwright test head تغییر کرده، پس اجرای CI جدید ضروری است. همچنین Tab/Shift+Tab snippet live، تنظیمات کامل چهارگانه و invalid formatter safety به‌صورت مستقل در suite فعلی کامل پوشش داده نشده‌اند. |
| `tests/e2e/web/app.web.spec.js` | ثبت suite برای Web؛ انجام‌شده | اجرای مجدد پس از آخرین تغییر core-suite لازم است. |
| `tests/e2e/standalone/app.standalone.spec.js` | ثبت suite برای Standalone؛ انجام‌شده | اجرای مجدد پس از آخرین تغییر core-suite لازم است. |
| `assets/app.css` | CSS generated Web؛ generated | از src/styles تولید می‌شود؛ منبع حقیقت نیست. |
| `assets/app.js` | JS generated Web؛ generated | از src/scripts تولید می‌شود؛ منبع حقیقت نیست. |
| `assets/codemirror.css` | CSS generated CodeMirror؛ generated | از source/build تولید می‌شود؛ منبع حقیقت نیست. |
| `assets/codemirror.js` | bundle generated CodeMirror؛ generated/vendor-containing | فایل بزرگ و تولیدی؛ تغییر مستقیم ممنوع/ناپایدار؛ منبع اصلی src/editors/codemirror و dependencyهای package است. |
| `dist/Alfa-Code-standalone.html` | خروجی یک‌فایلی Standalone؛ generated | باید از همان source Web ساخته شود؛ تست آفلاین و parity در Playwright/Build. |
| `src/code-preview/.gitkeep` | نگهداری پوشه؛ انجام‌شده | فایل خالی، بدون backlog. |
| `src/editor/.gitkeep` | نگهداری پوشه؛ انجام‌شده | فایل خالی، بدون backlog. |
| `src/footer/.gitkeep` | نگهداری پوشه؛ انجام‌شده | فایل خالی، بدون backlog. |
| `src/header/.gitkeep` | نگهداری پوشه؛ انجام‌شده | فایل خالی، بدون backlog. |
| `src/left-menu/.gitkeep` | نگهداری پوشه؛ انجام‌شده | فایل خالی، بدون backlog. |
| `src/right-menu/.gitkeep` | نگهداری پوشه؛ انجام‌شده | فایل خالی، بدون backlog. |

**یادداشت درباره فایل‌های generated:** چهار asset و Standalone به‌عنوان خروجی build شناسایی شدند؛ مسیرهای اصلی و sourceهای متناظر بررسی شدند. این فایل‌ها backlog مستقل ندارند و هر ایراد باید در source اصلاح و سپس با Build تولید شود. به‌دلیل حجم بسیار زیاد و minified بودن bundleهای `assets/codemirror.js` و `dist/Alfa-Code-standalone.html`، خواندن دستی تک‌تک کاراکترهای خروجی معنای مفیدی ندارد؛ تطبیق ساختاری/وجود کد و مسیر تولید ملاک بوده است. این محدودیت به‌صراحت ثبت می‌شود.

## 4. کارهای مانده تجمیع‌شده و بدون تکرار

موارد زیر کارهای فعال/نیازمند تکمیل‌اند؛ تکرار یک نیاز بین چند WO به یک ردیف تجمیع شده و همه منابع حفظ شده‌اند.

| ID | کار تجمیع‌شده | وضعیت فعلی و معیار تکمیل | منابع |
|---|---|---|---|
| R-01 | آزمون واقعی میان‌برهای صفحه‌کلید CodeMirror در مرورگر/OS هدف | هنوز انجام نشده؛ کلیدهای مستند باید روی سیستم واقعی بررسی شوند. | WO-005؛ docs/CODEMIRROR-KEYBOARD-SHORTCUTS.md بخش Platform notation و Notes and verification. |
| R-02 | تکمیل پذیرش Format Document | E2E HTML/CSS/JS و JS Undo/Redo وجود دارد؛ invalid input، حفظ متن در خطا، inactive tab history isolation، Preview و Standalone باید صریحاً تست شوند. | WO-008؛ docs/qa/ALFACODE-TEST-CATALOG.md بخش FMT؛ core-suite.js تست‌های FMT. |
| R-03 | تکمیل پذیرش Completion/Snippets | Popup و Enter برای چند snippet و Browser API source در کد E2E اضافه شده؛ اجرای CI پس از افزودن و تست واقعی Tab/Shift+Tab placeholderها و همه contextها باقی است. | WO-009؛ core-suite.js خطوط 187–213؛ docs/CODEMIRROR-CAPABILITIES-AND-PRIORITY.fa.md مرحله پنج. |
| R-04 | تکمیل پذیرش چهار تنظیم global و Light/Dark | تست theme switch/reload وجود دارد؛ propagation هر چهار setting بین همه تب‌ها، Reset/history independence، persistence، تمام interaction states و visual syntax colors نیازمند تست تکمیلی/انسانی است. | WO-010، خطوط 134، 171–173 و 268؛ src/settings/index.html و src/scripts/actions/settings-actions.js؛ docs/qa/ALFACODE-TEST-CATALOG.md بخش SET؛ core-suite.js PW-SET-001 در خط 158. |
| R-05 | تکمیل پذیرش Emmet | تست E2E expansion HTML/CSS و no-op در JS اضافه شده؛ اجرای CI جدید و تست دستی context guard و عدم تداخل با snippet Tab/Undo/Preview در هر دو target لازم است. | WO-011؛ src/editors/codemirror/emmet.mjs؛ core-suite.js خط 214 به بعد؛ docs/CODEMIRROR-KEYBOARD-SHORTCUTS.md بخش Emmet. |
| R-06 | تکمیل Playwright visual regression و evidence دائمی | baseline تأییدشده و `toHaveScreenshot` وجود ندارد؛ PNGهای منتخب باید توسط انسان بررسی، در docs/qa/evidence ذخیره و در گزارش append-only لینک شوند. | WO-015؛ docs/qa/PLAYWRIGHT.md بخش Evidence؛ docs/qa/evidence/README.md؛ docs/qa/ALFACODE-VISUAL-TEST-REPORT.md. |
| R-07 | ادامه Visual QA تاریخی با سیاست دو سناریو در هر batch | checkpoint بعدی HDR-002 WEB؛ 50/379 اجرا PASS و 329 NOT RUN در checkpoint. اجرای بعدی فقط با رعایت کاتالوگ، evidence و ثبت append-only. مهارت Copilot لغو شده و نباید بازسازی شود. | docs/qa/ALFACODE-VISUAL-QA-PROGRESS.md؛ ALFACODE-TEST-CATALOG.md؛ ALFACODE-VISUAL-TEST-REPORT.md؛ WO-012/013 Cancelled؛ WO-019. |
| R-08 | به‌روزرسانی مستندات roadmap و architecture بر اساس وضعیت امروز | اسناد قدیمی هنوز Settings/Undo/Search و Emmet را ناتمام معرفی می‌کنند. باید با current main و WOها تطبیق داده شوند، بدون اینکه roadmap پیشنهادی به‌طور خودکار مجوز اجرا شود. | docs/PROJECT-CAPABILITIES-AND-ROADMAP.md؛ docs/architecture/ACTIONS.md؛ docs/CODEMIRROR-CAPABILITIES-AND-PRIORITY.fa.md؛ docs/NEXT-STEPS-AND-FEATURE-REQUIREMENTS.*.md. |
| R-09 | بازبینی مجدد موارد قدیمی Code Review | Base URL منابع نسبی، threat model iframe، رفتار Sidebar right keyboard، Import/Fragment round-trip و storage/resize قدیمی باید با سورس فعلی دوباره ارزیابی شوند؛ تا آن زمان باگ قطعی اعلام نشوند. | docs/code-review/CONSOLIDATED-REVIEW.md بخش 523–604؛ docs/code-review/README.md. |

## 5. تناقض‌ها و اختلاف نسخه‌ها

1. **Settings و کنترل‌های پایه**
   - ادعای قدیمی: `docs/PROJECT-CAPABILITIES-AND-ROADMAP.md` خط 76 و بخش 2 خطوط 86–100 می‌گوید Settings placeholder و Undo/Redo/Reset/Search/Settings بدون handler هستند.
   - شاهد جدیدتر: WO-010 (Implementation log و amendmentهای Light/Dark) و `src/settings/index.html` و `src/scripts/actions/settings-actions.js` نشان می‌دهند تنظیمات پیاده‌سازی شده‌اند؛ WO-004 نیز Completed و Archived است؛ suite فعلی Search و Undo/Redo را تست می‌کند.
   - نتیجه: مستند roadmap قدیمی است و نباید مبنای تصمیم اجرایی فعلی قرار گیرد. هنوز باید وضعیت دقیق گروه registry `settings` از `actions/index.js` تفکیک شود؛ خالی‌بودن گروه با وجود عملیات settings در ماژول جداگانه لزوماً تناقض منطقی ندارد.

2. **Emmet به‌عنوان کار آینده یا کار پیاده‌سازی‌شده**
   - ادعای قدیمی: جمع‌بندی `docs/CODEMIRROR-CAPABILITIES-AND-PRIORITY.fa.md` خط 672 Emmet را گام بعدی معرفی می‌کند.
   - شاهد: WO-011 بخش Final implementation and verification، و `src/editors/codemirror/emmet.mjs`، و `tests/e2e/support/core-suite.js` تست EMM، پیاده‌سازی را نشان می‌دهند.
   - نتیجه: متن جمع‌بندی سند CodeMirror باید به‌روزرسانی شود؛ تست مرورگر و CI جدید همچنان لازم است.

3. **Completion و Emmet در Playwright**
   - ادعای قدیمی: WO-019 بخش Verification review و گزارش COPILOT-PLAYWRIGHT-IMPLEMENTATION-REPORT.md خطوط 39–43 می‌گویند E2E این رفتارها را پوشش نمی‌دهد.
   - شاهد جدید: `tests/e2e/support/core-suite.js` تست‌های CMP و EMM دارد. Compare از commit تست‌شده `252feb...` تا main فعلی نشان داد فایل core-suite تغییر کرده است.
   - نتیجه: ادعای «در سورس تست وجود ندارد» برای main فعلی منسوخ است؛ اما چون این تغییر بعد از آخرین Playwright run ثبت‌شده است، نتیجه CI برای این تست‌های جدید هنوز اثبات نشده. پس نباید آن‌ها را تست‌شده/موفق معرفی کرد.

4. **Playwright coverage در سند راهنما**
   - `docs/qa/PLAYWRIGHT.md` بخش Current coverage، تست‌های CMP/EMM و viewport کوتاه 390×667 را به‌طور کامل منعکس نمی‌کند، درحالی‌که core-suite فعلی آن‌ها را دارد.
   - نتیجه: راهنما باید پس از CI جدید با فهرست واقعی suite همگام شود.

5. **گزارش Visual QA و checkpoint**
   - گزارش تاریخی `ALFACODE-VISUAL-TEST-REPORT.md` برای baseline 48 PASS و 331 NOT RUN دارد؛ checkpoint بعد از دو اجرای HDR-001، 50 PASS و 329 NOT RUN را ثبت کرده است.
   - این دو جمع با هم تناقض ندارند اگر به زمان‌های متفاوت مربوط باشند: 48+331=379 در baseline و دو PASS جدید به 50+329=379 منجر می‌شوند. متن‌های تاریخی 361/377 در گزارش صریحاً stale معرفی شده‌اند؛ checkpoint می‌گوید از آن‌ها برای cursor استفاده نشود.
   - نتیجه: مقادیر فعلی checkpoint ملاک ادامه است؛ تاریخچه گزارش دست‌کاری نشود.

6. **Action registry در برابر Settings operations**
   - `docs/architecture/ACTIONS.md` می‌گوید گروه settings خالی است و preferenceها پیاده‌سازی نشده‌اند.
   - WO-010 و `src/scripts/actions/settings-actions.js` عملیات تنظیمات را ثبت می‌کنند.
   - نتیجه: ممکن است عملیات در ماژول settings-actions باشد ولی از registry group مجزا عبور نکند. پیش از اصلاح سند، قرارداد `src/scripts/actions/index.js` و ثبت handlerها باید با دقت بررسی شود؛ این مورد فعلاً نیازمند تطبیق فنی است، نه تناقض قطعی.

## 6. نیازمند بررسی انسانی

موارد زیر از روی متن/سورس به‌تنهایی قابل بستن نیستند:

- تأیید فیزیکی میان‌برها و کلیدهای CodeMirror در سیستم‌عامل و مرورگر واقعی.
- بررسی popup Completion، Enter، Tab/Shift+Tab و Emmet در محیط واقعی، خصوصاً زبان‌ها و contextهای مرزی.
- بررسی واقعی Format Document با JavaScript نامعتبر، حفظ محتوا، Preview، تب‌های غیرفعال و Standalone.
- بررسی هر چهار setting در تمام تب‌ها، reload، Reset/Undo، و همه حالت‌های visual interaction در Light/Dark.
- بررسی خوانایی tooltip تشخیص خطا و رنگ‌های syntax در نمونه‌های واقعی HTML/CSS/JS.
- تأیید انسانی candidate screenshotها، به‌ویژه Preview باریک در viewport موبایل 390×844 که WO-015 آن را نیازمند نظر کاربر ثبت کرده است.
- تصمیم اینکه baselineهای screenshot کدام stateها را پوشش دهند؛ ابزار مقایسه pixel جای تأیید usability/accessibility را نمی‌گیرد.
- re-audit امنیت Preview iframe و Base URL منابع نسبی، و رفتار Sidebar resize/keyboard بر اساس گزارش Code Review قدیمی.
- اجرای E2E جدید پس از تغییرات CMP/EMM در core-suite؛ تا پیش از آن، فقط وجود تست در source ثابت است.

## 7. وابستگی‌ها و ریسک‌های کلان

- **یک منبع حقیقت:** Web و Standalone باید از src مشترک تولید شوند؛ تغییر مستقیم assets/dist باعث drift می‌شود.
- **Source of truth و history:** textarea/buffer sync، CodeMirror history و multi-tab Reset/Undo باید مستقل و سالم بمانند.
- **آفلاین:** Completion، Emmet و Formatter باید بدون runtime network dependency کار کنند؛ Playwright Standalone فقط درخواست‌های خارجی مرورگر را block می‌کند و network host CI را قطع نمی‌کند.
- **سیاست UI:** هیچ تغییر layout، اندازه، موقعیت یا ترتیب کنترل‌ها بدون تأیید کاربر انجام نشود.
- **Human gate:** screenshot baseline و QA PASS فقط با PNG دائمی، بازبینی و پیوند گزارش معتبرند.
- **تاریخچه:** WO-012/013 لغو شده‌اند؛ فایل‌ها و سوابق حذف نشوند و مهارت Copilot بازسازی نشود.
- **مستندات تاریخی:** اسناد baseline 2026-12-20 در صورت استفاده بدون تطبیق با main فعلی می‌توانند باعث اجرای دوباره کار انجام‌شده یا حذف/تغییر اشتباه رفتار شوند.

## 8. ارجاعات issue/PR/commit

- در 98 فایل متنی بررسی‌شده، هیچ شماره GitHub Issue یا Pull Request مشخصی به‌عنوان محل پیگیری کارهای باقی‌مانده شناسایی نشد؛ پیگیری رسمی در حال حاضر از طریق Work Orders انجام می‌شود.
- ارجاع‌های اصلی commit و CI در WOها حفظ شده‌اند. از جمله:
  - آخرین Playwright موفق ثبت‌شده: run `51415089429`، commit `252feb313f7efc87981d8190742f630860be1800`، 32 passed.
  - Build validation برای ثبت WO-020: run `51427123120`، commit `999ac64445208b16418f845bb349b76089b23d40`، success.
  - Pages deployment روی generated-assets commit `07933eb5ac90b0b9be501ade38506101a3d2759c` در زمان آخرین بررسی queued بود؛ نتیجه موفقیت برای آن اعلام نمی‌شود.
- مقایسه `252feb...` تا `07933e...` تعداد 54 commit جلوتر بودن main را نشان داد و تغییر `tests/e2e/support/core-suite.js` را در diff تأیید کرد؛ بنابراین اجرای قبلی 32/32 را نمی‌توان به‌طور خودکار به نسخه فعلی suite نسبت داد.

## 9. محدودیت‌های ممیزی

1. 98 فایل متنی فهرست شدند و برای هر فایل در بخش 3 هدف/وضعیت/مانده/وابستگی ثبت شد. فایل‌های بزرگ generated و vendor به‌عنوان خروجی build از مسیر source و شواهد ساخت بررسی شدند؛ تک‌تک کاراکترهای bundleهای چندمیلیون‌بایتی به‌صورت دستی بازخوانی نشدند.
2. 86 فایل PNG باینری‌اند و جزو ممیزی فایل‌های متنی نیستند؛ برای تأیید بصری باید جداگانه باز شوند و نظر انسانی اخذ شود.
3. این ممیزی جای اجرای تست‌ها را نمی‌گیرد. هیچ تست Playwright جدیدی در این مرحله اجرا نشده؛ آخرین نتیجه واقعی Playwright همان run ثبت‌شده در WO-015 است.
4. نبودن TODO/FIXME متنی در سورس به معنی نبودن bug یا نیاز QA نیست؛ معیار وضعیت کارهای باز، WOهای فعال و شواهد تست است.
5. گزارش‌های roadmap و code review با تاریخ 2026-12-20 یا قدیمی‌تر ممکن است در زمان نگارش درست بوده باشند؛ وضعیت امروز باید از سورس و Work Orders جدیدتر استنتاج شود.

## 10. نتیجه و اولویت پیشنهادی

ترتیب پیشنهادی برای ادامه، بدون گسترش دامنه و بدون تغییر UI:

1. اجرای مجدد Playwright CI برای suite فعلی و ثبت نتیجه دقیق روی main.
2. تکمیل E2Eهای مشخص R-02 تا R-05 (invalid formatter safety، snippet Tab navigation، چهار تنظیم global، Emmet context guards).
3. انجام تأیید انسانی موارد R-01 و visual checks مربوط به WO-010/015.
4. تکمیل baseline/evidence دائمی WO-015 فقط پس از تأیید انسانی.
5. همگام‌سازی roadmapها و architecture docs با وضعیت واقعی؛ این کار مستندسازی مستقل است و نباید قابلیت‌های جدید را بدون تصمیم کاربر فعال کند.
6. re-audit موارد Code Review قدیمی و ثبت WO مستقل فقط برای مواردی که هنوز در سورس فعلی قابل بازتولیدند.

**وضعیت نهایی این ممیزی:** گزارش تجمیعی تهیه شده؛ موارد فعال از موارد تاریخی/پیشنهادی تفکیک شده‌اند. هیچ مورد حدسی به‌عنوان باگ قطعی اعلام نشده و موارد نیازمند بررسی انسانی در بخش مستقل آمده‌اند.
