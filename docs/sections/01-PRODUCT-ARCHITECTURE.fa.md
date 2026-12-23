# معماری و نمای کلی AlfaCode

> مرجع محصول و معماری؛ مبنای بررسی: main در WO-021، commit e954f503556371fa1275782de5767a290dbfc111. [مرکز مستندات](../README.md).

## هدف و محدوده

AlfaCode یک محیط مرورگری برای نوشتن و اجرای HTML، CSS و JavaScript با پیش‌نمایش زنده است. دو خروجی دارد: نسخه Web ماژولار و فایل Standalone مستقل که باید بدون وابستگی اجرایی به CDN یا فایل‌های پروژه قابل استفاده باشد.

دامنه فعلی شامل سه سند کد مستقل، CodeMirror 6، ورود HTML، تولید خروجی HTML، ذخیره محلی، تنظیمات Editor و Preview در iframe است. مدیریت کامل چند پروژه، Share میزبانی‌شده، همکاری هم‌زمان، LSP و AI Assistant در سورس فعلی پیاده‌سازی نشده‌اند.

## اصول ثابت

- تمام متن‌های داخل UI انگلیسی هستند؛ زبان مستندات توسعه می‌تواند فارسی یا انگلیسی باشد.
- چیدمان، اندازه، موقعیت، فاصله و ترتیب کنترل‌ها بدون تأیید صریح کاربر تغییر نکند.
- سورس ماژولار زیر src/ مرجع ویرایش است؛ index.html، assets/ و dist/ خروجی Build هستند.
- Web و Standalone از یک سورس تولید می‌شوند.
- محتوای کاربر نباید بی‌صدا حذف یا بازنویسی شود.
- داده‌های کاربر به سرویس بیرونی ارسال یا منتشر نشوند مگر با اقدام و تأیید صریح کاربر.
- رنگ‌های رابط از src/styles/tokens/colors.css تأمین می‌شوند.
- ثبت و اجرای هر تغییر از طریق [سیستم Work Orders](../../WORK-ORDERS/README.md) انجام می‌شود.

## مرزهای معماری

| مسیر | مالکیت |
|---|---|
| src/app-shell.html | اسکلت اصلی HTML و نقاط جایگذاری کامپوننت‌ها |
| src/header، src/left-menu، src/right-menu، src/footer | قاب اصلی و ناوبری |
| src/editor | نوار ابزار، تب‌ها و Textareaهای سه زبان |
| src/editors/editor-manager.js | ساخت Editorها، همگام‌سازی Bufferها و History |
| src/editors/codemirror | CodeMirror، زبان‌ها، Completion، Emmet، Diagnostics، Format و Theme |
| src/code-preview | قاب Preview و iframe |
| src/settings | UI تنظیمات |
| src/scripts/actions | عملیات برنامه بر اساس گروه Action |
| src/scripts/editor.js | رابط محدود دسترسی به DOM و Toast |
| src/styles | CSS سراسری و رنگ‌های مرکزی |
| scripts | Build، سرور تست و ابزارهای توسعه |
| tests/e2e | تست‌های مرورگر Web و Standalone |

## تناقض مهم با مستندات قدیمی: موتور ویرایشگر

سندهای قدیمی ادعا می‌کردند Simple Editor و CodeMirror دو موتور قابل انتخاب‌اند. در سورس فعلی، src/editors/editor-manager.js فقط CodeMirror را مقداردهی می‌کند؛ setMode فقط codemirror را می‌پذیرد و سه Textarea پنهان به‌عنوان Buffer و پل همگام‌سازی باقی مانده‌اند. در tree فعلی ماژول مستقل Simple Editor یا مسیر انتخاب آن پیدا نشد. بنابراین ادعای «دو موتور قابل انتخاب» منسوخ است؛ اگر این قابلیت هنوز تصمیم محصول است، باید به‌عنوان نیاز آینده ثبت شود.

## وضعیت محصول

- سه Buffer مستقل HTML/CSS/JS حفظ می‌شوند.
- Preview زنده باقی می‌ماند؛ تغییر به اجرای دستی نیازمند تصمیم جداگانه است.
- Standalone باید CSS/JS برنامه و CodeMirror را داخل خود داشته باشد.
- پروژه فعلی یک Workspace سه‌سندی است؛ CRUD کامل پروژه‌ها وجود ندارد.
- وجود گزینه‌های Projects/Analytics/Reports و Share در UI به معنی وجود گردش‌کار کامل آن‌ها نیست.
- Search سراسری سه تب، مدیریت چند پروژه، Share، Version History پایدار، Git Diff/Merge، Collaboration، LSP، Console مستقل و Debugging پیشرفته در نقشه‌راه‌اند، نه قابلیت‌های تأییدشده فعلی.

## منابع سورس

src/app-shell.html؛ src/editors/editor-manager.js؛ src/editors/codemirror/index.js؛ src/scripts/actions/index.js و ماژول‌های UI/Editor/File/Project/Settings.

## موارد نیازمند بررسی انسانی

- آیا Simple Editor قرار است دوباره به‌عنوان موتور مستقل پشتیبانی شود؟
- قرارداد نهایی مدیریت چند پروژه و Share هنوز تصمیم‌گیری نشده است.
- هرگونه تغییر دامنه محصول یا UI باید از طریق Work Order و تأیید صریح انجام شود.
