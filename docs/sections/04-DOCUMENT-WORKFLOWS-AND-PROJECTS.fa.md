# گردش‌کار سند، Import، Paste و Export

> مرجع عملیات فایل و Workspace سه‌سندی. [مرکز مستندات](../README.md).

## 1. مدل داده فعلی

Workspace فعلی سه Buffer مستقل HTML، CSS و JavaScript دارد. تعویض تب Bufferهای دیگر را حذف نمی‌کند. این مدل به‌تنهایی سیستم مدیریت چند پروژه نیست؛ چرخه عمر کامل Create/Rename/Duplicate/Delete/Switch برای پروژه‌ها پیاده‌سازی نشده است.

## 2. Import فایل HTML

ورودی از File Picker یا Drag & Drop به Action گروه File می‌رسد. فقط فایل‌های .html/.htm یا MIMEهای text/html و application/xhtml+xml پذیرفته می‌شوند. سقف اندازه 10 MiB است. FileReader خطا، لغو و شکست شروع را مدیریت می‌کند و پیام انگلیسی نشان می‌دهد.

پس از خواندن، Action مربوط به Editor محتوای سند را تجزیه می‌کند، Bufferها را به‌روزرسانی می‌کند، CodeMirror را Sync می‌کند، ذخیره‌سازی و Preview را اجرا می‌کند و تب HTML را فعال می‌کند. Import جایگزین محتوای هر سه Buffer می‌شود؛ بنابراین باید رفتار آن با داده آزمایشی و نه محتوای واقعی کاربر آزموده شود.

### قواعد استخراج HTML

- پردازش با DOMParser انجام می‌شود.
- یک تگ style بدون Attribute می‌تواند به CSS منتقل شود؛ اگر چند Style وجود داشته باشد یا Style دارای Attribute باشد، در HTML باقی می‌ماند.
- فقط یک Script inline کلاسیکِ بدون Attribute و بدون src، در صورت داشتن متن، می‌تواند به JS منتقل شود.
- Scriptهای متعدد، دارای Attribute، Module، Data و External در HTML باقی می‌مانند تا type، ترتیب و زمان اجرا از بین نرود.
- گره‌های منتقل‌شده با Comment slot یکتا جایگزین می‌شوند تا محل اصلی در سند حفظ شود.
- محتوای داخل noscript برای استخراج نادیده گرفته می‌شود.
- در خطای DOMParser ورودی اصلی بدون دستکاری برگردانده می‌شود.
- سند کامل ممکن است اسکلت doctype/html/head/body خود را در تب HTML حفظ کند؛ تبدیل خودکار به fragment انجام نمی‌شود.

این رفتار عمداً محافظه‌کارانه است؛ استخراج همه Script/Styleها یا بازسازی بی‌قیدوشرط آن‌ها می‌تواند معنای سند را تغییر دهد.

## 3. Paste سند HTML کامل

Paste سند کامل در تب HTML پردازش می‌شود. محتوای HTML در Selection جاری جایگزین می‌شود؛ CSS و JS استخراج‌شده به Bufferهای مربوط اضافه می‌شوند. قبل از افزودن بلوک جدید، بررسی جلوگیری از تکرار انجام می‌شود. پس از آن Editorها Sync، داده‌ها Persist و Preview Render می‌شوند.

Paste با Import فایل یکسان نیست: Import هر سه Buffer را جایگزین می‌کند، اما Paste HTML را در محل Selection قرار می‌دهد و بلوک‌های CSS/JS را به محتوای موجود اضافه می‌کند.

## 4. Clear و Reset

- Clear از Header یا Editor می‌تواند فقط تب فعال را پاک کند یا با تأیید جداگانه هر سه تب را خالی کند.
- Reset پروژه از Action گروه Project تأیید می‌گیرد و هر سه Buffer را پاک می‌کند.
- Reset یک عملیات هماهنگ سه‌تب است؛ یک Undo محتوای قبل را برای هر سه Buffer برمی‌گرداند و Redo دوباره آن‌ها را خالی می‌کند.
- History عادی هر سند مستقل از اسناد دیگر است.

## 5. Download

Action گروه Project سند HTML نهایی را از Buffer HTML می‌سازد، CSS را در style و JS را در script قرار می‌دهد و فایل alfa-code-export.html را دانلود می‌کند. این Export ساده است و قرارداد بسته پروژه، Assetهای پیوندی، فایل‌های متعدد یا حفظ همه Metadata سند واردشده را تضمین نمی‌کند.

## 6. پروژه‌ها و Share

گروه Action با نام project در Registry وجود دارد و در سورس فعلی عملیات download و reset را ثبت می‌کند. این موضوع به معنی وجود مدیریت چند پروژه نیست. کنترل Share در Preview وجود دارد اما Handler اجرایی مشاهده نشده است. هر طراحی آینده برای پروژه‌ها باید مدل داده، نسخه‌بندی، مهاجرت LocalStorage، جداسازی Buffer/History و بازیابی حذف را تعریف کند. Share نیازمند تصمیم صریح درباره میزبانی، احراز هویت، حریم خصوصی، نگهداری و حذف است؛ هیچ Upload نباید بدون تأیید نهایی کاربر انجام شود.

## 7. وابستگی‌ها و ریسک‌ها

- Import/Paste به DOMParser، XMLSerializer، FileReader و رفتار مرورگر وابسته‌اند.
- مسیرهای نسبی و فایل‌های خارجی در Preview مبتنی بر srcdoc ممکن است به Base URL مورد انتظار کاربر دسترسی نداشته باشند؛ این موضوع نیازمند تست است.
- سقف 10 MiB پیش از FileReader اعمال می‌شود؛ تست فایل مرزی، نوع نامعتبر و خطای خواندن لازم است.
- رفتار Import روی template، textarea، noscript، Commentها و سند کامل/fragment باید با تست پذیرش مرورگر تأیید شود.
- Download فعلی یک HTML واحد می‌سازد و نباید به‌عنوان Export کامل پروژه معرفی شود.

## 8. منابع سورس

src/scripts/actions/file-actions.js، src/scripts/actions/editor-actions.js، src/scripts/actions/project-actions.js، src/editor/index.html و src/editors/editor-manager.js.

## 9. کارهای باز

WO-019 و گزارش بازبینی فنی، آزمون‌های پذیرش Import/Paste، حفظ Metadata، مسیرهای نسبی و بازیابی خطا را نیازمند بررسی می‌دانند. تصمیم مدل چندپروژه‌ای و Share هنوز باز است.
