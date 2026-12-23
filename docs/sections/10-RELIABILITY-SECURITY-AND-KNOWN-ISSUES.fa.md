# پایداری، امنیت و ریسک‌های شناخته‌شده

> رجیستر جاری ریسک‌ها و یافته‌های بازبینی کد. گزارش اصلی تاریخی در docs/code-review/CONSOLIDATED-REVIEW.md حفظ شده است. [مرکز مستندات](../README.md).

## روش خواندن وضعیت‌ها

- **اصلاح سورس دیده شد:** پیاده‌سازی فعلی نشانه اصلاح دارد؛ این وضعیت معادل Browser-verified نیست.
- **نیازمند تست:** باید در Web و/یا Standalone بازتولید و نتیجه ثبت شود.
- **تصمیم محصول:** رفتار مطلوب بدون تصمیم کاربر مشخص نیست.
- **ریسک/پیشنهاد:** ایراد قطعی اثبات نشده و نیازمند Threat Model، Benchmark یا شواهد بیشتر است.

این جدول خلاصه جاری 32 یافته گزارش بازبینی است. جزئیات تاریخی، متن پیشنهادها و سوابق تغییر در گزارش اصلی حفظ شده‌اند و این سند مرجع وضعیت جاری است.

## رجیستر یافته‌ها

| ID | موضوع | ارزیابی فعلی | اقدام/ریسک باقیمانده |
|---|---|---|---|
| CR-01 | حفظ type/attribute و محل Script هنگام Import | اصلاح محافظه‌کارانه در سورس | فقط یک Script ساده کلاسیک بدون Attribute استخراج می‌شود؛ سایر موارد در HTML می‌مانند. تست مرورگر برای Module/Data/Multiple/External لازم است. |
| CR-02 | حذف ناخواسته محتوا با Regex/DOMParser | اصلاح سورس مشاهده شد | پردازش ساختاری DOM و Slotها استفاده می‌شود؛ تست template، textarea، Comment و noscript لازم است. |
| CR-03 | حفظ media در Style | اصلاح محافظه‌کارانه | Style دارای Attribute استخراج نمی‌شود؛ در HTML باقی می‌ماند. آزمون چاپ و media لازم است. |
| CR-04 | ترتیب و محل اجرای Script | اصلاح محافظه‌کارانه | Scriptهای متعدد/دارای Attribute/Module/External در HTML باقی می‌مانند؛ ترتیب و زمان اجرا باید مرورگر تست شود. |
| CR-05 | کنترل‌های UI بدون Handler | بخشی حل شده | Undo/Redo، Download، Clear، Reset، Editor Search، Format و Settings فعال‌اند؛ Header Search، Help و Preview actions هنوز Handler مشخص ندارند. |
| CR-06 | Drag & Drop محدود به HTML | اصلاح سورس مشاهده شد | مسیر File Actions سراسری است؛ تست Drop روی سه تب و بیرون Editor لازم است. |
| CR-07 | aria-hidden و دسترسی Rail بسته | حل قطعی اعلام نمی‌شود | Sidebarها rail هستند و ممکن است محتوا همچنان در Focus order باشد؛ تست Keyboard/Screen Reader لازم است. |
| CR-08 | aria-expanded در Hover | تابع مشترک applyOpen آن را تنظیم می‌کند | رفتار تعاملی Hover/Click/Escape باید تأیید شود. |
| CR-09 | Import سند کامل در برابر Fragment | تصمیم محصول باز | سند کامل ممکن است اسکلت HTML را حفظ کند؛ تبدیل خودکار به body fragment انجام نمی‌شود. |
| CR-10 | Base URL و منابع نسبی Preview | نیازمند تست | srcdoc ممکن است Base URL مورد انتظار نداشته باشد؛ لینک‌ها و منابع خارجی بررسی شوند. |
| CR-11 | مشاهده خطا و Console Preview | بخشی حل شده | console و Runtime error به والد Forward می‌شوند؛ Console panel اختصاصی وجود ندارد. |
| CR-12 | خطای LocalStorage/Quota | هشدار ذخیره وجود دارد | Storage denial و Quota واقعی، شکست جزئی سه Buffer و بازیابی/Export پشتیبان تست شوند. |
| CR-13 | سقف فایل و FileReader | اعتبارسنجی سورس وجود دارد | نوع فایل و سقف 10 MiB و پیام خطا پیاده شده؛ تست مرزی و مرورگر لازم است. |
| CR-14 | کارایی Live Preview | Benchmark لازم | debounce 250ms و جلوگیری از Render یکسان وجود دارد؛ سندهای بزرگ باید اندازه‌گیری شوند. |
| CR-15 | Resize در اندازه‌های مختلف | اصلاحات هندسی وجود دارد | بازبودن هم‌زمان Sidebarها کنترل می‌شود؛ breakpointهای 768/900 و تعامل واقعی باید بازبینی شوند. |
| CR-16 | Keyboard/Focus/ARIA | اصلاحات بخشی وجود دارد | تب‌ها و Resizerها کلیدها و aria value دارند؛ Screen Reader و Focus order هنوز تأیید نشده‌اند. |
| CR-17 | امنیت iframe | sandbox وجود دارد | allow-scripts/modals/forms/popups فعال‌اند و allow-same-origin نیست؛ Threat Model و تست امنیتی مستقل لازم است. |
| CR-18 | Toastها و اعلان‌ها | بهبود سورس وجود دارد | متن با textContent درج می‌شود و مدت/تعداد کنترل می‌شود؛ UX واقعی و dismiss نیازمند تصمیم/تست است. |
| CR-19 | Paste تکراری CSS/JS | جلوگیری از بلوک یکسان وجود دارد | سیاست Merge/Replace برای Paste چندباره هنوز باید با نمونه‌های واقعی تأیید شود. |
| CR-20 | بازیابی تب فعال | اصلاح سورس وجود دارد | active-tab ذخیره و هنگام راه‌اندازی بازیابی می‌شود؛ تست Reload در Playwright موجود است. |
| CR-21 | لینک‌های Sidebar با href=# | بخشی placeholder است | مقصد و رفتار لینک‌های placeholder نیازمند تصمیم محصول است؛ ناوبری جعلی نباید فعال فرض شود. |
| CR-22 | مشاهده خطای Import/Persist/Render | بخشی حل شده | FileReader، ذخیره و Render پیام‌های مجزا دارند؛ پوشش همه مسیرهای شکست ناقص است. |
| CR-23 | معماری و تکرار کد | بهبود معماری انجام شده | Action Registry و ماژول‌های مسئولیت‌محور وجود دارند؛ یکپارچه‌سازی کامل و کیفیت نگهداری همچنان قابل ارزیابی است. |
| CR-24 | Simple Editor و امکانات تکمیلی | وضعیت مستند قدیمی منسوخ | سورس فعلی فقط CodeMirror را فعال می‌کند؛ وجود موتور Simple Editor تأیید نشد. |
| CR-25 | RTL و بومی‌سازی | تصمیم محصول باز | UI انگلیسی است؛ جهت و زبان محتوای کاربر در Preview سیاست مستقل و کامل ندارد. |
| CR-26 | لاگ‌های توسعه | logهای تشخیصی حذف شده‌اند | هشدار و خطای واقعی باقی است؛ در صورت افزودن log موقت، پیش از انتشار بازبینی شود. |
| CR-27 | استخراج Script/Style از noscript | اصلاح سورس مشاهده شد | تابع isWithinNoscript عناصر را از استخراج مستثنا می‌کند؛ تست پذیرش مرورگر لازم است. |
| CR-28 | برخورد Comment با Slot ثابت | اصلاح سورس مشاهده شد | نام Slotها یکتا و وابسته به سند ساخته می‌شوند؛ تست Collision/Multiple لازم است. |
| CR-29 | حذف Commentهای سطح Document/Trim Fragment | اصلاح سورس مشاهده شد | مسیر serialization از childNodes استفاده می‌کند؛ حفظ Comment و whitespace باید تست شود. |
| CR-30 | جمع عرض دو Sidebar | اصلاح سورس مشاهده شد | reconcileSidebarWidths بودجه دو طرف را لحاظ می‌کند؛ تست ترکیب Resize/viewport لازم است. |
| CR-31 | اعتبارسنجی مقدارهای ذخیره‌شده | اصلاح سورس مشاهده شد | تنظیمات Editor و مقادیر عددی UI Normalize/Clamp می‌شوند؛ Storageهای خراب باید تست شوند. |
| CR-32 | جهت کلیدهای Resize Sidebar راست | اصلاح سورس مشاهده شد | opts.reverse جهت ArrowLeft/ArrowRight را معکوس می‌کند؛ تست فیزیکی و دسترس‌پذیری لازم است. |

## ریسک‌های امنیتی و حریم خصوصی

1. کد JavaScript کاربر عمداً در iframe اجرا می‌شود؛ sandbox محدودکننده است اما نباید «ایزوله‌سازی مطلق» نامیده شود.
2. Preview می‌تواند modal، form و popup باز کند؛ هر مجوز جدید sandbox نیازمند دلیل و Threat Model است.
3. منابع خارجی در HTML کاربر ممکن است به شبکه درخواست دهند؛ Standalone بودن برنامه به معنی منع درخواست‌های خود محتوای کاربر نیست.
4. پیام iframe فقط باید به‌عنوان داده پردازش شود و هرگز به‌صورت HTML تزریق/اجرا نشود.
5. Share/Upload میزبانی‌شده وجود ندارد؛ هر قابلیت آینده باید مقصد داده، دسترسی، نگهداری، حذف و تأیید نهایی کاربر را تعریف کند.

## ریسک‌های پایداری داده

- سه Buffer در LocalStorage ذخیره می‌شوند؛ Storage Quota و Private mode باید تست شوند.
- شکست ذخیره یک Buffer نباید به‌عنوان موفقیت کامل Workspace گزارش شود.
- Import و Reset عملیات مخرب‌اند و باید پیام روشن، تأیید و مسیر Undo قابل اتکا داشته باشند.
- History عادی پس از Reload به‌عنوان Version History پایدار نگهداری نمی‌شود.

## منابع و وابستگی‌ها

- گزارش تاریخی: docs/code-review/CONSOLIDATED-REVIEW.md (یافته‌های 1 تا 32، متن پیشنهادها و سوابق تاریخی).
- Import/Preview: src/scripts/actions/editor-actions.js و src/scripts/actions/file-actions.js.
- Sidebar/Resize: src/scripts/actions/ui-actions.js و src/styles/app.css.
- Storage/Settings: src/scripts/actions/settings-actions.js و src/editors/codemirror/editor-settings.mjs.
- iframe: src/code-preview/index.html و ساخت Preview در editor-actions.js.
- تست‌ها: scripts/test-actions.mjs و tests/e2e/.

## موارد نیازمند بررسی انسانی

- تست‌های مرورگر برای CR-01 تا CR-04، CR-06 تا CR-08، CR-10 تا CR-20 و CR-27 تا CR-32 باید بر اساس خطر و Work Order مرتبط برنامه‌ریزی شوند.
- Threat Model برای اجرای کد کاربر و بررسی واقعی Screen Reader/Keyboard انجام نشده است.
- Benchmark عملکرد Preview و آزمون Storage Quota تکمیل نشده‌اند.
- موارد CR-09، CR-21 و CR-25 نیازمند تصمیم محصول هستند، نه اصلاح حدسی.
