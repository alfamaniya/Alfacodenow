# Preview و محیط اجرای کد کاربر

> مرجع ساخت سند اجرا، iframe، خطاها و مرزهای امنیتی. [مرکز مستندات](../README.md).

## 1. معماری اجرا

Preview در src/code-preview/index.html قرار دارد و از iframe با شناسه previewFrame استفاده می‌کند. Actionهای Editor در src/scripts/actions/editor-actions.js سند HTML اجرا را از سه Buffer می‌سازند و از طریق srcdoc به iframe می‌دهند.

پس از تغییر Buffer، رندر با debounce حدود 250ms زمان‌بندی می‌شود. اگر خروجی ساخته‌شده با آخرین خروجی یکسان باشد، iframe دوباره مقداردهی نمی‌شود. خطای ساخت سند با Toast انگلیسی گزارش می‌شود و خطاهای تکراری تا بازیابی وضعیت محدود می‌شوند.

## 2. ساخت سند Preview

ساخت سند با DOMParser انجام می‌شود و در صورت نبود، charset و viewport metadata اضافه می‌شوند. رنگ‌های مرکزی پروژه در یک style داخلی به سند Preview تزریق می‌شوند. CSS کاربر در محل Style slot استخراج‌شده قرار می‌گیرد؛ اگر Slot وجود نداشته باشد و CSS خالی نباشد، Style به head افزوده می‌شود.

کد واسط برای دریافت پیام‌های Console و خطاهای Runtime در head قرار می‌گیرد. JavaScript کاربر در محل Script slot استخراج‌شده بازگردانده می‌شود؛ اگر Slot وجود نداشته باشد، Script به انتهای body افزوده می‌شود. تگ‌های استخراج‌نشده در HTML باقی می‌مانند.

## 3. Sandbox و ارتباط پیام

iframe فعلی از این sandbox permissions استفاده می‌کند: allow-scripts، allow-modals، allow-forms و allow-popups. allow-same-origin در فهرست مجوزها نیست. این ترکیب برای اجرای کد کاربر محدودیت‌هایی ایجاد می‌کند و نباید بدون بررسی امنیت و سازگاری گسترش یابد.

کد داخل iframe با postMessage پیام Console و خطا را به صفحه والد می‌فرستد. Listener والد event.source را با contentWindow همان iframe مقایسه می‌کند و نشانگر پیام اختصاصی و نوع پیام را بررسی می‌کند. پیام Console در Console والد ثبت می‌شود و خطاهای Runtime با Toast نمایش داده می‌شوند.

این پیاده‌سازی یک پنل Console در UI ایجاد نمی‌کند. همچنین این مستند ادعای ممیزی امنیتی کامل iframe یا اعتبارسنجی کامل تمام پیام‌ها را مطرح نمی‌کند؛ بررسی امنیتی و آزمون حمله/مرز sandbox باید مستقل انجام شود.

## 4. انواع خطا

- Syntax Diagnostics و Style Lint متعلق به Editor هستند و قبل از اجرا، بر اساس Parser و قواعد محلی نمایش داده می‌شوند.
- خطای ساخت Preview به Toast والد منجر می‌شود.
- console.log/info/warn/error از iframe به Console والد Forward می‌شوند.
- window error و unhandledrejection در iframe به پیام خطا و Toast تبدیل می‌شوند.

این مسیرها نباید در مستندات با یکدیگر یکی فرض شوند.

## 5. منابع خارجی و آفلاین

خود برنامه Standalone باید بدون درخواست خارجی برای فایل‌های برنامه اجرا شود. این الزام به معنی آفلاین بودن محتوای کد کاربر نیست: HTML واردشده ممکن است منابع خارجی یا مسیرهای نسبی داشته باشد. در محیط srcdoc، مسیر نسبی ممکن است Base URL مورد انتظار کاربر را نداشته باشد و بارگذاری منبع خارجی به شبکه و CORS وابسته است.

Standalone network guard در Playwright درخواست‌های خارجی صفحه را مسدود/ثبت می‌کند؛ این موضوع شبکه میزبان CI را قطع نمی‌کند و نباید به‌عنوان قطع کامل شبکه سیستم معرفی شود.

## 6. کنترل‌های Preview

Markup کنترل‌های Refresh، Run، Copy، Share و Fullscreen را دارد؛ در سورس فعلی Handler اجرایی برای این کنترل‌ها مشاهده نشده است. Preview در حال حاضر با تغییر Editor به‌صورت خودکار Render می‌شود. تعریف رفتار جدید Run/Refresh یا اتصال Copy/Share/Fullscreen باید در Work Order مستقل مشخص شود و نباید با فرض وجود قابلیت فعلی مستند شود.

## 7. محدودیت‌ها و ریسک‌ها

- مسیرهای نسبی، Base URL و منابع خارجی نیازمند سناریوهای مرورگر هستند.
- کد کاربر عمداً اجرا می‌شود؛ sandbox را بدون Threat Model گسترش ندهید.
- پیام‌های iframe باید فقط به‌عنوان داده پردازش شوند، نه HTML قابل اجرا.
- رندر مجدد سند بزرگ نیازمند Benchmark است؛ وجود debounce به‌تنهایی اثبات عملکرد مناسب نیست.
- هیچ Console panel یا ابزار Debugger اختصاصی در UI فعلی وجود ندارد.

## 8. منابع سورس و تست

src/code-preview/index.html؛ src/scripts/actions/editor-actions.js؛ src/styles/tokens/colors.css؛ tests/e2e/support/core-suite.js؛ docs/sections/09-TESTING-AND-QA.fa.md.

## 9. موارد باز

آزمون مسیرهای نسبی، منابع خارجی، رفتار Scriptهای واردشده، خطاهای Runtime، محدودیت‌های sandbox، پیام‌های postMessage و عملکرد سندهای بزرگ باید در محیط واقعی انجام و نتیجه در QA/Work Order ثبت شود.
