# تنظیمات، Theme و سیستم رنگ/ظاهر

> مرجع تنظیمات Editor، تم‌ها و CSS مرکزی. [مرکز مستندات](../README.md).

## 1. تنظیمات فعال

صفحه Settings در src/settings/index.html قرار دارد. بخش General چهار تنظیم مشترک برای هر سه تب HTML/CSS/JavaScript دارد:

| تنظیم | مقدار پیش‌فرض | مقادیر مجاز |
|---|---|---|
| Line Wrapping | خاموش | روشن/خاموش |
| Tab Size | 4 | 2، 4، 8 |
| Indent Unit | دو فاصله | دو فاصله، چهار فاصله، Tab character |
| Editor Theme | Dark | Dark، Light |

تغییر تنظیمات بلافاصله روی تمام Editorها اعمال می‌شود و نباید متن سند را بازنویسی کند. UI کنترل‌ها از src/settings/index.html و منطق ذخیره/اعمال از src/scripts/actions/settings-actions.js می‌آید.

## 2. مدل اعمال تنظیمات

ماژول src/editors/codemirror/editor-settings.mjs مقادیر را Normalize می‌کند و از CodeMirror Compartment برای Line Wrapping، Tab Size، Indent Unit و Theme استفاده می‌کند. مقدار نامعتبر یا خارج از فهرست مجاز به مقدار پیش‌فرض برمی‌گردد.

مقادیر پیش‌فرض دقیق:

- lineWrapping: false
- tabSize: 4
- indentUnit: دو فاصله
- theme: dark

تنظیمات در LocalStorage با کلید alfa-code:editor-settings ذخیره می‌شوند. خطای خواندن/نوشتن با fallback و console warning مدیریت می‌شود؛ تست واقعی Quota و Storage denial همچنان لازم است.

## 3. Themeها

Theme تیره از One Dark استفاده می‌کند. Theme روشن از EditorView theme اختصاصی و Syntax Highlighting معنایی استفاده می‌کند. رنگ‌های Syntax روشن شامل متن اصلی تیره، Tag سبز، Delimiter خاکستری، Attribute بنفش، String قرمز، Comment خاکستری-آبی، و دسته‌های مجزای CSS/JavaScript هستند.

Theme کل برنامه و Editor با data-theme روی عنصر html هماهنگ می‌شود. انتخاب Theme از Settings در همان لحظه اعمال می‌شود و پس از Reload از LocalStorage بازیابی می‌شود.

## 4. رنگ‌های مرکزی و CSS

تمام رنگ‌های UI و Shadowهای مشتق‌شده در src/styles/tokens/colors.css تعریف می‌شوند. src/styles/app.css و کامپوننت‌ها باید از این Tokenها استفاده کنند. Build نیز فایل‌های سورس مرتبط را برای رنگ‌های hard-coded بررسی می‌کند و در صورت مشاهده رنگ خارج از فایل Token خطا می‌دهد.

رنگ‌های Preview نیز از همین Tokenها به سند iframe تزریق می‌شوند تا مثال پیش‌فرض با پوسته برنامه هماهنگ باشد. رنگ‌هایی که کاربر در CSS خودش تعریف می‌کند مستقل از Tokenهای UI هستند.

## 5. قواعد طراحی و تغییرات

- تغییر ظاهر، فاصله، ابعاد یا جایگاه کنترل‌ها نیازمند تأیید صریح کاربر است.
- رنگ جدید باید به Token مرکزی افزوده شود؛ رنگ literal در کامپوننت‌ها اضافه نشود.
- Light Syntax palette نباید دسته‌های معنایی HTML/CSS/JS را تخت و یک‌رنگ کند.
- Dark theme فعلی One Dark است و تغییر آن بدون درخواست مجاز نیست.
- تنظیمات مشترک‌اند؛ تغییر در یک تب باید به دو تب دیگر نیز اعمال شود.

## 6. تست و وضعیت تأیید

scripts/test-actions.mjs مقادیر پیش‌فرض، Normalize، اعمال Compartmentها، حفظ متن، Theme extension و کنتراست رنگ‌های Syntax روشن را بررسی می‌کند. Playwright در سورس تست تغییر Theme و ماندگاری پس از Reload را دارد؛ این تست در هر دو پروژه Web/Standalone ثبت شده است.

بااین‌حال WO-010 در Verification است: بررسی بصری واقعی نمونه‌های HTML/CSS/JavaScript در Light و Dark، تمام چهار تنظیم در تب‌ها، Tooltip و حالت‌های تعاملی، و تأیید انسانی هنوز باقی است. وجود تست ساختاری یا Build موفق معادل تأیید بصری نیست.

## 7. منابع سورس

src/settings/index.html؛ src/scripts/actions/settings-actions.js؛ src/editors/codemirror/editor-settings.mjs؛ src/editors/codemirror/light-syntax-theme.mjs؛ src/styles/tokens/colors.css؛ src/styles/app.css.
