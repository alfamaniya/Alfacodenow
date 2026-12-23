# Actionها، وضعیت برنامه و Persistence

> مرجع Action Registry، همگام‌سازی Buffer، History و LocalStorage. [مرکز مستندات](../README.md).

## 1. Action Registry

رجیستری مرکزی در src/scripts/actions/index.js با API نسخه 1 روی window.AlfaCodeActions منتشر می‌شود. APIهای عمومی:

- registerGroup(group, handlers)
- register(group, name, handler)
- has(group, name)
- run(group, name, context)

نام‌ها اعتبارسنجی می‌شوند؛ گروه/Action تکراری یا Handler نامعتبر خطا می‌دهد. run همیشه Promise برمی‌گرداند و نتیجه موفق یا ناموفق را با ok، status، group، name و value/error استاندارد می‌کند.

## 2. گروه‌ها و تعداد Actionهای فعلی

بر اساس ثبت گروه‌ها در سورس فعلی:

| گروه | تعداد | مسئولیت |
|---|---:|---|
| ui | 10 | تب‌ها، ناوبری، Clear، Format، Sidebar و Split |
| editor | 4 | Buffer، Preview، Paste، اعمال سند Import و Clear |
| file | 1 | اعتبارسنجی و خواندن فایل HTML |
| project | 2 | Download و Reset |
| settings | 3 | Get، Update و Reset تنظیمات |
| **مجموع** | **20** | — |

Actionهای ثبت‌شده به معنی وجود مدیریت کامل پروژه یا Settings گسترده نیستند؛ هر گروه فقط عملیات واقعی ماژول خود را دارد.

## 3. مرز ماژول‌ها

- actions/index.js: Registry و قرارداد اجرای Action.
- actions/ui-actions.js: ناوبری، تب‌ها، Clear confirmation، Sidebarها، Resize و Split.
- actions/editor-actions.js: Bufferها، Preview، Paste، Import document application، Persistence و Clear.
- actions/file-actions.js: File Picker، Drag & Drop، FileReader، نوع فایل و سقف اندازه.
- actions/project-actions.js: خروجی HTML و Reset هماهنگ.
- actions/settings-actions.js: خواندن، Normalize، اعمال و ذخیره تنظیمات.
- scripts/editor.js: پل محدود DOM شامل iframe، Textareaها و Toast.
- scripts/ui-interactions.js: نقطه ورود سازگار با Build؛ منطق Controller در آن نیست.

## 4. مدل Buffer و Sync

سه Textarea برای HTML/CSS/JS Bufferهای سطح برنامه‌اند و مقدار آن‌ها توسط منطق Import، Persistence و Preview خوانده می‌شود. CodeMirror EditorState وضعیت تعاملی هر سند را نگه می‌دارد. Listener تغییر سند CodeMirror متن را به Textarea منتقل و رویداد input ایجاد می‌کند. Sync برنامه‌ای از Textarea به CodeMirror از Editor Manager انجام می‌شود و با isolateHistory از History تایپی کاربر جدا می‌ماند.

این دو لایه باید همواره همگام بمانند؛ هر تغییر جدید در مسیر Import، Clear، Paste یا Restore باید هر دو را به‌روزرسانی کند.

## 5. History

- Undo/Redo عادی در CodeMirror و برای هر سند مستقل است.
- با تعویض تب، History تب‌های دیگر نباید تغییر کند.
- Format Document یک تراکنش History مستقل ایجاد می‌کند.
- Reset/Clear All هماهنگ، محتوای هر سه Buffer را به‌عنوان یک عملیات سطح برنامه ثبت می‌کند؛ یک Undo همه را برمی‌گرداند و Redo دوباره همه را پاک می‌کند.
- Sync برنامه‌ای Buffer از History عادی جداست.
- History عادی در حافظه Editor است و به معنی Version History پایدار پس از Reload نیست.

## 6. LocalStorage و کلیدها

| کلید | داده |
|---|---|
| alfa-code:html | Buffer HTML |
| alfa-code:css | Buffer CSS |
| alfa-code:js | Buffer JavaScript |
| alfa-code:active-tab | تب فعال |
| alfa-code:left-w | عرض منوی چپ |
| alfa-code:right-w | عرض منوی راست |
| alfa-code:split | نسبت Editor/Preview |
| alfa-code:editor-settings | تنظیمات Editor و Theme |

ذخیره Bufferها با debounce حدود 400ms انجام می‌شود و قبل از pagehide/beforeunload تلاش برای Flush وجود دارد. اگر ذخیره یکی از سه Buffer شکست بخورد، Toast هشدار نمایش داده می‌شود که کاربر پیش از بستن صفحه کد را Copy یا Export کند. خطاهای Storage برای اندازه Sidebar و Split در Console گزارش می‌شوند.

## 7. خطاها و ریسک‌ها

مقادیر خراب یا ناسازگار LocalStorage باید به مقدار پیش‌فرض امن برگردند؛ مقدار عددی UI باید finite و در بازه مجاز Clamp شود. ذخیره‌سازی سه Buffer جدا انجام می‌شود، بنابراین شکست جزئی ممکن است رخ دهد. خطای Storage باید برای کاربر قابل مشاهده باشد و کاربر به Copy/Export پیش از خروج راهنمایی شود. آزمون Quota، Private mode، malformed values و بازیابی پس از شکست همچنان لازم است.

- LocalStorage ممکن است به دلیل Quota، Private mode یا محدودیت مرورگر در دسترس نباشد؛ بازیابی و Export پشتیبان باید در تست بررسی شوند.
- ذخیره سه Buffer جداست؛ شکست جزئی ممکن است وضعیت ذخیره متفاوتی برای هر تب ایجاد کند.
- تعویض تب و Sync نباید History سند دیگر را تغییر دهد.
- Settings و ابعاد UI کلیدهای جدا از Bufferهای کاربر دارند.
- LocalStorage نسخه‌بندی‌شده برای پروژه‌های متعدد یا تاریخچه نسخه‌ها نیست.

## 8. منابع سورس

src/scripts/actions/index.js؛ تمام فایل‌های src/scripts/actions/؛ src/scripts/editor.js؛ src/editors/editor-manager.js؛ src/editors/codemirror/index.js.
