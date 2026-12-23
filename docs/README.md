# مرکز مستندات AlfaCode

> این فایل نقطه ورود واحد به مستندات محصول است. برای هر بخش فقط یک سند راهنمای مرجع نگهداری می‌شود. اسناد تاریخی، کاتالوگ تست و شواهد به‌عنوان منابع پشتیبان حفظ می‌شوند، نه راهنماهای موازی.

## راهنمای شروع

1. برای قوانین الزامی عامل‌های هوش مصنوعی، ابتدا [AGENTS.md](../AGENTS.md) را بخوانید.
2. برای ثبت و اجرای هر تغییر مخزن، [WORK-ORDERS/README.md](../WORK-ORDERS/README.md) و [ACTIVE.md](../WORK-ORDERS/ACTIVE.md) الزامی‌اند.
3. برای فهم محصول، از سندهای بخش‌های زیر استفاده کنید.
4. برای آخرین وضعیت کارهای باز، Work Order مربوطه مرجع وضعیت است؛ این اسناد توضیح معماری/رفتارند و جایگزین Work Order نیستند.

## اسناد مرجع بخش‌ها

| بخش | سند مرجع | محدوده |
|---|---|---|
| محصول و معماری | [01 — معماری محصول](sections/01-PRODUCT-ARCHITECTURE.fa.md) | هدف، محدوده، مرزهای ماژول و نقشه‌راه محصول |
| Shell و رابط کاربری | [02 — قاب و UI](sections/02-APPLICATION-SHELL-AND-UI.fa.md) | Header، Sidebar، Editor/Preview layout، Footer، responsive و کنترل‌ها |
| Editor و CodeMirror | [03 — ویرایشگر](sections/03-EDITOR-AND-CODEMIRROR.fa.md) | زبان‌ها، History، Completion، Snippets، Emmet، Diagnostics، Format و Shortcutها |
| سند و فایل‌ها | [04 — گردش‌کار فایل](sections/04-DOCUMENT-WORKFLOWS-AND-PROJECTS.fa.md) | Import، Paste، Clear، Reset، Download و وضعیت Projects/Share |
| Preview و Runtime | [05 — محیط اجرا](sections/05-PREVIEW-AND-EXECUTION.fa.md) | ساخت سند، iframe، Sandbox، پیام‌ها، خطاها و منابع خارجی |
| Settings و Styling | [06 — تنظیمات و ظاهر](sections/06-SETTINGS-THEMING-AND-STYLING.fa.md) | چهار تنظیم Editor، Theme، رنگ‌ها و CSS tokens |
| Action و Persistence | [07 — وضعیت و ذخیره‌سازی](sections/07-ACTIONS-STATE-AND-PERSISTENCE.fa.md) | Registry، گروه‌ها، Buffer sync، History و LocalStorage |
| Build و انتشار | [08 — Build و Standalone](sections/08-BUILD-OFFLINE-AND-RELEASE.fa.md) | Node/npm، Build، Asset hash، Offline و GitHub Actions |
| تست و QA | [09 — تست و QA](sections/09-TESTING-AND-QA.fa.md) | Unit/Regression، Playwright، سناریوها، Baseline و شواهد |
| پایداری و ریسک | [10 — ریسک‌ها و یافته‌ها](sections/10-RELIABILITY-SECURITY-AND-KNOWN-ISSUES.fa.md) | 32 یافته بازبینی، امنیت، داده و موارد نیازمند بررسی |

## قانون مالکیت محتوا

- هر موضوع فنی فقط در یک سند بالا توضیح کامل و قابل نگهداری دارد.
- سندهای دیگر فقط در صورت نیاز به سند مرجع لینک می‌دهند؛ متن کامل یک موضوع را کپی نمی‌کنند.
- هر تغییر معماری/رفتار باید سند مالک همان بخش را به‌روز کند.
- وضعیت پیاده‌سازی و معیارهای انجام کار در Work Order ثبت می‌شوند؛ راهنماها نباید جایگزین وضعیت واقعی Work Order شوند.
- گزارش Runها و شواهد QA append-only هستند و حذف/بازنویسی نمی‌شوند.
- فایل‌های تاریخی Review و ممیزی برای ردیابی نگهداری می‌شوند، اما مرجع وضعیت جاری نیستند.
- اسناد جدید فقط وقتی ساخته شوند که بخش جدید و مرز مالکیت مستقل و واقعی داشته باشد؛ برای یادداشت کوتاه یا نتیجه یک Run سند جدا نسازید.
- متن UI همچنان انگلیسی می‌ماند؛ فارسی بودن این مستندات به معنی مجوز فارسی‌سازی محصول نیست.

## منابع عملیاتی و تاریخی که حفظ می‌شوند

| منبع | وضعیت و دلیل نگهداری |
|---|---|
| [AGENTS.md](../AGENTS.md) | اصل الزامی کار عامل‌ها؛ خارج از راهنمای محصول |
| [Work Orders](../WORK-ORDERS/README.md) | سوابق اصلی درخواست‌ها، معیارها، تصمیم‌ها و Commitها؛ حذف‌ناپذیر |
| [کاتالوگ تست](qa/ALFACODE-TEST-CATALOG.md) | فهرست داده‌محور شناسه‌های سناریو؛ سند QA به آن ارجاع می‌دهد |
| [گزارش اجرای Visual QA](qa/ALFACODE-VISUAL-TEST-REPORT.md) | تاریخچه Append-only اجراها و شواهد؛ حذف/بازنویسی نشود |
| [شواهد QA](qa/evidence/) | PNGهای واقعی هر Run؛ تاریخچه شواهد حفظ شود |
| [گزارش بازبینی کد](code-review/CONSOLIDATED-REVIEW.md) | گزارش تاریخی 32 یافته و منابع؛ وضعیت جاری در سند 10 است |
| [گزارش ممیزی کارهای مانده](REMAINING-WORK-CONSOLIDATED-REVIEW.fa.md) | Snapshot تاریخی WO-020؛ منبع اصلی وضعیت جاری نیست |

## نقشه انتقال اسناد پراکنده

این جدول مسیر مهاجرت اسناد موجود را ثبت می‌کند. «حذف پس از انتقال» فقط وقتی مجاز است که محتوای منحصربه‌فرد آن در سند مرجع ثبت، لینک‌های جاری منتقل و بازخوانی/اعتبارسنجی شده باشد.

| سند قدیمی | مقصد/جایگزین | تصمیم |
|---|---|---|
| docs/CODEMIRROR-CAPABILITIES-AND-PRIORITY.fa.md | حذف شد؛ محتوا در سند 03 منتقل شد. Commit حذف: 8fd786f9494cec90cbbb59236b57a4a78088f626. |
| docs/CODEMIRROR-KEYBOARD-SHORTCUTS.md | حذف شد؛ میان‌برها در سند 03 ادغام شدند. Commit حذف: 7b4831771832d158e11d1bb0add363c65be6d8cd. |
| docs/NEXT-STEPS-AND-FEATURE-REQUIREMENTS.md | حذف شد؛ قواعد و نیازهای جاری در اسناد 01، 04، 05، 08، 09 و 10 ادغام شدند. Commit حذف: a60853537ba4b3539fbd30ce35de1d3906aa6870. |
| docs/NEXT-STEPS-AND-FEATURE-REQUIREMENTS.fa.md | حذف شد؛ محتوای تکراری/منحصربه‌فرد در اسناد مرجع ادغام شد. Commit حذف: be55ab0ab150feb71491538e9641524edce731cd. |
| docs/PROJECT-CAPABILITIES-AND-ROADMAP.md | حذف شد؛ وضعیت جاری در اسناد بخش‌ها و Work Orders جایگزین شد. Commit حذف: 99b9851f1419491cc99ea41d85448f10d6081c89. |
| docs/architecture/ACTIONS.md | حذف شد؛ معماری و تعداد Actionها در سند 07 ادغام شد. Commit حذف: 0d34bdcd1b92da230c181baefc0677bbbf12457a. |
| docs/code-review/README.md | حذف شد؛ قواعد Review در مرکز مستندات و سند 10 منعکس شد. Commit حذف: a427054f9aaa5fab17321334d429f8c1101d72cc. |
| docs/qa/PLAYWRIGHT.md | حذف شد؛ دستورها و معماری در سند 09 ادغام شد. Commit حذف: 9944202b7d4148f511fe98a90567ff24e9766e39. |
| docs/qa/COPILOT-PLAYWRIGHT-IMPLEMENTATION-REPORT.md | حذف شد؛ خلاصه عملیاتی در سندهای 08/09 و سوابق دقیق در WO-015 حفظ شد. Commit حذف: b434344549472fa6513c56e84f4290f81fcf02dc. |
| docs/qa/ALFACODE-VISUAL-QA-PROGRESS.md | حذف شد؛ Checkpoint مربوط به Runner لغوشده بود؛ آمار تاریخی در سند 09 و جزئیات Run در گزارش Append-only حفظ شدند. Commit حذف: 81510ab637b0546fb6c345b7633d73d4e06eceba. |
| docs/qa/evidence/README.md | حذف شد؛ سیاست PNG و Evidence در سند 09 ادغام شد. Commit حذف: ba0e41bf4433d64c2934bec4a983077d9404650d. |
| docs/code-review/CONSOLIDATED-REVIEW.md | سند 10 | حفظ به‌عنوان سابقه تاریخی منبع‌دار؛ سند 10 مرجع وضعیت جاری است |
| docs/qa/ALFACODE-TEST-CATALOG.md | سند 09 | حفظ به‌عنوان داده مرجع شناسه‌های سناریو |
| docs/qa/ALFACODE-VISUAL-TEST-REPORT.md | سند 09 | حفظ به‌عنوان گزارش Append-only |
| docs/REMAINING-WORK-CONSOLIDATED-REVIEW.fa.md | سندهای 01–10 و WO-020 | حفظ به‌عنوان Snapshot ممیزی و سابقه WO-020 |

## سابقه ممیزی و محدودیت‌ها

در بازبینی لینک‌های گزارش تاریخی Visual QA هفت مقصد PNG قدیمی در Git tree پیدا نشد. سطرهای Append-only حفظ شده‌اند؛ فهرست دقیق این موارد در سند 09 ثبت شده و تا بازیابی شواهد اصلی یا اجرای مجدد نباید به‌عنوان PASS قابل مشاهده فرض شوند.

مبنای ممیزی متنی قبلی 98 فایل ورودی در Snapshot مشخص بود؛ گزارش ممیزی، خودش خروجی آن کار بود و جزو ورودی‌های اولیه محسوب نمی‌شد. در WO-021 سندهای مرجع از روی سورس و مستندات موجود ساخته شده‌اند. اسناد منسوخ حذف نمی‌شوند مگر بعد از انتقال محتوای یکتا و بررسی ارجاع‌ها. سوابق Work Order، گزارش‌های Append-only و تصاویر QA خارج از محدوده حذف‌اند.
