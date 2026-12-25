# Build، خروجی Standalone و انتشار

> مرجع توسعه، Bundle، نسخه‌بندی و GitHub Actions. [مرکز مستندات](../README.md).

## 1. پیش‌نیاز و فرمان‌ها

پروژه با Node.js 26 LTS و npm ساخته می‌شود. نسخه اصلی Node در فایل `.nvmrc` برابر 26 تعریف شده و `package.json` نیز بازه `>=26.0.0 <27` را الزام می‌کند. Workflowها با `actions/setup-node@v7.2.0` و `check-latest: true` آخرین Patch از شاخه LTS 26 را دریافت می‌کنند. نصب وابستگی‌های قفل‌شده:

    npm ci

Build یک‌باره:

    node scripts/build.mjs --once

Build اولیه و سپس Watch:

    node scripts/build.mjs

برای اجرای Watch، فرمان باید فعال بماند و با Ctrl+C متوقف شود. تست‌های قرارداد Action:

    node scripts/test-actions.mjs

Playwright commands در سند [Testing و QA](09-TESTING-AND-QA.fa.md) آمده‌اند.

## 2. ورودی‌های Build و ترتیب ادغام

scripts/build.mjs سورس کامپوننت‌ها را از src/ می‌خواند و آن‌ها را در src/app-shell.html جایگذاری می‌کند. CSS هر کامپوننت به بخش متناظر در CSS برنامه اضافه می‌شود. CodeMirror با esbuild به assets/codemirror.js Bundle می‌شود.

اسکریپت‌های برنامه به ترتیب گروه‌های Action، UI entry bridge، Editor DOM bridge، Editor/File actions و Editor Manager ترکیب می‌شوند. رنگ‌های مرکزی نیز به CSS برنامه و Preview تزریق می‌شوند.

Build اعتبارسنجی می‌کند که رنگ‌های UI خارج از فایل Token تعریف نشده باشند، Markerهای کامپوننت وجود داشته باشند، تعداد اجزای کلیدی HTML درست باشد و ارجاع Assetها دقیقاً یک بار موجود باشد.

## 3. خروجی‌ها

| خروجی | نقش |
|---|---|
| index.html | ورودی نسخه Web ماژولار |
| assets/app.css | CSS برنامه و کامپوننت‌ها |
| assets/app.js | منطق برنامه و Actionها |
| assets/codemirror.css | CSS CodeMirror |
| assets/codemirror.js | Bundle موتور CodeMirror و افزونه‌ها |
| dist/Alfa-Code-standalone.html | یک فایل HTML با CSS و JavaScript داخلی |

فایل Standalone با تزریق CSS و JS به HTML تولید می‌شود و به Asset URLهای پروژه نیاز ندارد. وابستگی‌های CodeMirror، Prettier و Emmet در Bundle محلی قرار می‌گیرند.

## 4. نسخه و Cache

نسخه پایه در package.json نگهداری می‌شود. در GitHub Actions شماره Run و زمان UTC برای Build metadata استفاده می‌شوند. هر Asset CSS/JS با SHA-256 محتوایی Hash می‌شود و Query version در URL آن قرار می‌گیرد؛ فقط با تغییر محتوا URL عوض می‌شود.

## 5. Workflowهای GitHub Actions

### Build validation

.github/workflows/build.yml با Push به main، Pull Request به main و workflow_dispatch اجرا می‌شود. مراحل اصلی:

1. Checkout با `actions/checkout@v7.0.1` و نصب Node.js 26 از `.nvmrc` با `actions/setup-node@v7.2.0`.
2. npm ci.
3. node scripts/build.mjs --once.
4. node scripts/test-actions.mjs.
5. Commit و Push خروجی‌های تولیدشده در صورت تغییر.

### Playwright E2E

.github/workflows/playwright.yml با تغییر در سورس، تست‌ها، تنظیمات و وابستگی‌های Playwright یا اجرای دستی فعال می‌شود. این Workflow دو هدف Web و Standalone را در Chromium تست می‌کند؛ از `actions/cache@v6.1.0` برای Cache مرورگر و `actions/upload-artifact@v7.0.2` برای ذخیره گزارش/تصویر/Trace با نگهداری 14 روزه استفاده می‌کند.

### Email Standalone

.github/workflows/email-standalone.yml فقط با workflow_dispatch و تأیید ورودی confirm_send اجرا می‌شود. ابتدا آخرین main را Build می‌کند، Standalone را به بخش‌های پیوسته BIN تقسیم می‌کند و پس از اعتبارسنجی تنظیمات SMTP ایمیل ارسال می‌کند. این Workflow از `actions/checkout@v7.0.1`، `actions/setup-node@v7.2.0` و Action ارسال ایمیل `dawidd6/action-send-mail` نسخه v24 با SHA ثابت `27bf7a883db6de205849f760badd38a1a3ce0dd0` استفاده می‌کند. برای ارسال دستی فایل است و بخشی از Build عادی یا انتشار عمومی نیست.

## 6. الزامات آفلاین

- Standalone نباید برای اجرای برنامه به CDN یا فایل پروژه خارجی نیاز داشته باشد.
- همه وابستگی‌های Runtime باید در خروجی Embed شوند.
- فایل‌های Browser binary مربوط به Playwright در Repository نگهداری نمی‌شوند.
- کد کاربر ممکن است خودش منابع خارجی داشته باشد؛ این با وابستگی Runtime خود AlfaCode تفاوت دارد.
- Playwright Standalone درخواست‌های خارجی صفحه را مسدود و بررسی می‌کند، اما شبکه سیستم میزبان CI را قطع نمی‌کند.

## 7. بررسی انتشار

Build موفق، تست خودکار موفق و Deployment موفق سه نتیجه جدا هستند. برای هر تغییر باید SHA دقیق Commit و Run مربوط به همان Commit بررسی شود. Pages Deployment باید جدا از Build Validation گزارش شود. Run در حالت queued، pending یا in_progress موفق محسوب نمی‌شود.

## 8. فایل‌های مرجع

package.json، package-lock.json، scripts/build.mjs، scripts/prepare-email-parts.mjs، scripts/serve-test.mjs و Workflowهای GitHub Actions. فایل scripts/build-components.mjs یک ابزار قدیمی/جایگزین است و در فرمان Build استاندارد و Workflow اصلی استفاده نمی‌شود؛ scripts/build.mjs مرجع Build جاری است.
