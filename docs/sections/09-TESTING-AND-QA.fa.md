# تست، QA و شواهد بصری

> مرجع واحد روش تست، Playwright، CI، شواهد و وضعیت پوشش. [مرکز مستندات](../README.md).

## 1. لایه‌های تست

| لایه | ابزار/فایل | هدف |
|---|---|---|
| Regression/Unit | scripts/test-actions.mjs | قرارداد Action، Parser، Lint، Format، Settings، Completion، Snippets و Emmet |
| Build validation | .github/workflows/build.yml | نصب وابستگی، Build Web/Standalone و تست Action |
| Browser E2E | Playwright و tests/e2e/ | تعامل واقعی مرورگر برای Web و Standalone |
| Manual/Visual QA | سناریوهای کاتالوگ و بازبینی انسانی | ظاهر، تعامل، دسترس‌پذیری و پذیرش بصری |

این لایه‌ها جایگزین یکدیگر نیستند. وجود تست در سورس به معنی اجرای موفق آن نیست؛ Build موفق نیز تأیید بصری محسوب نمی‌شود.

## 2. فرمان‌های تست

نصب و آماده‌سازی:

    npm ci
    npx playwright install chromium
    node scripts/build.mjs --once

تست قرارداد و Regression:

    node scripts/test-actions.mjs

تست مرورگر:

    npm run test:e2e
    npm run test:e2e:web
    npm run test:e2e:standalone

Playwright از Chromium استفاده می‌کند. Web از سرور محلی loopback و خروجی Standalone از همان Build تولیدشده اجرا می‌شود. تست‌ها از داده مصنوعی و Browser Context جدا استفاده می‌کنند و نباید داده واقعی کاربر را بخوانند یا تغییر دهند.

## 3. ساختار Playwright

- playwright.config.mjs: پروژه‌های web-chromium و standalone-chromium، timeout، server و گزارش.
- scripts/serve-test.mjs: سرور محلی محدود به loopback که فقط entry، assets و Standalone را سرو می‌کند.
- tests/e2e/support/core-suite.js: سناریوهای مشترک و Helperهای CodeMirror.
- tests/e2e/web/app.web.spec.js: ثبت Suite برای Web.
- tests/e2e/standalone/app.standalone.spec.js: ثبت همان Suite برای Standalone.

Suite فعلی در سورس، Startup، تب‌ها و Bufferها، Sync، Undo/Redo و Reset هماهنگ، Search، Format، Preview، Theme/Persistence، viewportها، Completion/Snippets و Emmet را پوشش می‌دهد. سناریوهای CMP و EMM در سورس فعلی اضافه شده‌اند؛ تا اجرای CI جدید نباید آن‌ها را اجراشده و موفق معرفی کرد.

## 4. آخرین شواهد Playwright و محدودیت اعتبار

آخرین اجرای موفقی که در WO-015 ثبت شده، Run 51415089429 روی Commit 252feb313f7efc87981d8190742f630860be1800 است: 32 تست موفق، 16 Web و 16 Standalone. Artifact آن با شناسه 17696323487 شامل گزارش، تصاویر و Traceهاست.

این نتیجه متعلق به همان Commit است. فایل tests/e2e/support/core-suite.js بعداً تغییر کرده و تست‌های Completion و Emmet به آن افزوده شده‌اند؛ اجرای 32/32 قدیمی، این تست‌های تازه را تأیید نمی‌کند. برای تأیید Suite جاری باید Playwright روی HEAD جدید اجرا و نتیجه همان SHA بررسی شود.

## 5. تست‌های بصری و Baseline

در حال حاضر Screenshot baseline تأییدشده با toHaveScreenshot در Repository ثبت نشده است. سیاست صحیح:

1. Candidate snapshot را از Build مشخص تولید کن.
2. PNG و Diff را در اندازه واقعی بازبینی کن.
3. فقط پس از تأیید انسانی، Baseline را Commit کن.
4. Suite را بدون update-snapshots دوباره اجرا کن.

Pixel comparison به‌تنهایی Usability، Accessibility یا رفتار صحیح را اثبات نمی‌کند. برای سناریوی بصری کاتالوگ، PNG دائمی باید زیر docs/qa/evidence/<RUN-ID>/<TARGET>/ ذخیره، دوباره باز و اعتبارسنجی و از گزارش همان Run لینک شود.

## 6. کاتالوگ سناریوها و گزارش تاریخی

فایل docs/qa/ALFACODE-TEST-CATALOG.md کاتالوگ تفصیلی سناریوها و شناسه‌های پایدار است؛ 195 تعریف سناریو و 379 اجرای هدف مستقل در آخرین Snapshot گزارش‌شده دارد. آخرین Checkpoint تاریخی Runner بازنشسته 50 PASS و 329 NOT RUN ثبت کرده بود؛ این اعداد فقط وضعیت تاریخی همان Build هستند و Cursor آن اکنون مرجع اجرای جاری نیست. این فایل به‌عنوان داده مرجع Scenario ID نگهداری می‌شود، نه راهنمای اصلی روش تست.

گزارش docs/qa/ALFACODE-VISUAL-TEST-REPORT.md Append-only است و تاریخچه Runها و شواهد را حفظ می‌کند. آن را بازنویسی یا حذف نکن. ممیزی لینک‌ها در WO-021 هفت ارجاع PNG قدیمی را یافت که فایل مقصدشان در Git tree فعلی وجود ندارد: Standalone/TAB-001، WEB/TAB-003، Standalone/TAB-003، WEB و Standalone برای TAB-004 و WEB و Standalone برای TAB-005 از Run قدیمی 20261223-1730-BOTH-3de8e4d. سطرهای تاریخی گزارش دست‌کاری نمی‌شوند و این تصاویر نباید از نو ساخته یا PASS فرض شوند؛ بازسازی آن‌ها فقط با شواهد اصلی یا اجرای مجدد مجاز است. Progress checkpoint قدیمی در docs/qa/ALFACODE-VISUAL-QA-PROGRESS.md مربوط به فرایند Copilot Visual QA بازنشسته‌شده است؛ شمارنده و Cursor آن نباید به‌عنوان وضعیت جاری تلقی شود.

دو Skill قدیمی Copilot Visual QA طبق درخواست کاربر و WO-012/WO-013 لغو و حذف شده‌اند. آن‌ها دوباره ساخته نشوند. Playwright مستقل است و به Skillهای Copilot وابستگی ندارد.

## 7. پوشش و وضعیت‌های باز

- WO-005: میان‌برهای صفحه‌کلید نیازمند تأیید فیزیکی در مرورگر/سیستم‌عامل هدف.
- WO-008: ورودی نامعتبر Format، عدم تغییر تب‌های غیرفعال و History استقلالی نیازمند تأیید تکمیلی.
- WO-009: Popup واقعی Completion، پذیرش Enter و حرکت Tab/Shift+Tab در همه زبان‌ها و هر دو هدف.
- WO-010: چهار تنظیم، Tooltip، حالت‌های تعاملی و تم‌ها نیازمند تأیید بصری.
- WO-011: Emmet و Context guardها در Web/Standalone نیازمند اجرای زنده.
- WO-015: Baselineها، PNGهای دائمی و تأیید انسانی، به‌خصوص Preview موبایل، باز هستند.
- WO-019: هماهنگ‌کننده بازبینی نهایی همین موارد در وضعیت Verification است.

## 8. محدوده مرورگر و Offline

Playwright فعلی Chromium را هدف می‌گیرد؛ Firefox و WebKit در Scope تأییدشده اولیه نیستند. Standalone network guard درخواست‌های خارجی صفحه را مسدود/ثبت می‌کند؛ شبکه Host CI را قطع نمی‌کند. هرگونه ادعای تست آفلاین باید دقیقاً بگوید کدام لایه و چه درخواست‌هایی بررسی شده‌اند.

## 9. واژگان وضعیت تست

- Source-present: کد در سورس وجود دارد.
- Implemented: تغییر کدنویسی انجام شده است.
- Automated-tested: تست خودکار مرتبط اجرا و موفق شده است.
- Browser-verified: رفتار در مرورگر واقعی اجرا و ثبت شده است.
- Needs testing: پیاده‌سازی وجود دارد اما اعتبارسنجی باقی است.
- Blocked: پیش‌نیاز یا محیط مانع تست است.
- Deployed: خروجی منتشرشده پس از Deployment بررسی شده است.

این وضعیت‌ها جایگزین یکدیگر نیستند. یک تست queued یا اجرا‌نشده موفق نیست و یک Build موفق، تأیید مرورگر یا Deployment را اثبات نمی‌کند.

## 10. سیاست شواهد

- هر Run شناسه و Commit دقیق دارد.
- نتایج فقط PASS، FAIL، BLOCKED، NOT RUN یا NEEDS HUMAN REVIEW هستند.
- تست اجرا‌نشده از گزارش حذف نمی‌شود.
- شواهد قدیمی بازنویسی نمی‌شوند؛ Retest شناسه Run جدید می‌گیرد.
- برای PASS بصری، PNG دائمی و لینک‌شده الزامی است.
- Work Order تا بسته‌شدن معیارها و تأیید انسانی در ACTIVE باقی می‌ماند.

## 11. منابع عملیاتی

playwright.config.mjs؛ scripts/serve-test.mjs؛ tests/e2e/؛ scripts/test-actions.mjs؛ .github/workflows/build.yml؛ .github/workflows/playwright.yml؛ docs/qa/ALFACODE-TEST-CATALOG.md؛ docs/qa/ALFACODE-VISUAL-TEST-REPORT.md؛ docs/qa/evidence/.
