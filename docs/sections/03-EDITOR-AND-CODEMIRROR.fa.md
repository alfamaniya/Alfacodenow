# ویرایشگر و CodeMirror 6

> مرجع واحد موتور ویرایش، قابلیت‌های زبان، میان‌برها و وضعیت Editor. [مرکز مستندات](../README.md).

## معماری Editor

سه Editor مستقل برای HTML، CSS و JavaScript ساخته می‌شوند. Markup و Textareaهای متناظر در src/editor/index.html هستند. src/editors/editor-manager.js برای هر Textarea یک CodeMirror EditorView می‌سازد؛ Textarea پنهان می‌شود و به‌عنوان Buffer و پل همگام‌سازی با منطق برنامه باقی می‌ماند.

- تغییر CodeMirror به Textarea منتقل و رویداد input صادر می‌شود.
- تغییرات برنامه‌ای Textarea از طریق syncFromBuffers به CodeMirror منتقل می‌شوند.
- تغییرات برنامه‌ای Buffer با isolateHistory از History عادی کاربر جدا می‌شوند.
- Editor Manager فرمان‌های Undo/Redo، Search، Format و اعمال Settings را فراهم می‌کند.
- History عادی هر سند مستقل است؛ Reset پروژه در سطح AlfaCode یک عملیات هماهنگ سه‌سندی دارد.

در سورس فعلی موتور فعال CodeMirror 6 است. Textareaها موتور Simple Editor قابل انتخاب نیستند.

## بسته‌ها و زبان‌ها

وابستگی‌های مهم در package.json و package-lock.json:

- codemirror و بسته‌های @codemirror/*
- @codemirror/lang-html، lang-css، lang-javascript
- @codemirror/autocomplete، commands، search، language، lint
- @codemirror/theme-one-dark
- prettier برای Format محلی
- @emmetio/codemirror6-plugin برای Emmet محلی

پیکربندی در src/editors/codemirror/index.js از basicSetup استفاده می‌کند و زبان‌های HTML/CSS/JavaScript را به‌صورت مستقل فعال می‌کند. Basic Setup شامل keymapهای پایه ویرایش، History، Search، Folding، Completion و Close Brackets است.

## قابلیت‌های فعال

| حوزه | وضعیت فعلی |
|---|---|
| Syntax Highlighting و Parser | فعال برای HTML/CSS/JavaScript |
| Line numbers، Gutter و Active line | فعال از Basic Setup |
| Folding و Bracket Matching | فعال |
| Multiple selections/cursors | فعال از keymapهای پایه |
| Undo/Redo | فعال، History مستقل هر سند |
| Search/Replace | پنل داخلی CodeMirror برای سند فعال |
| Go to Line و Select Next Occurrence | از Search Keymap |
| Completion | پیشنهادهای بومی زبان + منابع محلی اختصاصی |
| Snippets | HTML/CSS/JS با Tab Stop |
| Browser API Completion | برای گیرنده‌های شناخته‌شده در JavaScript |
| Emmet | فقط HTML/CSS و فقط با میان‌بر صریح |
| CSS Color Picker | swatch در مقادیر رنگ CSS و CSS توکار HTML؛ انتخابگر بومی مرورگر و ثبت در History هر دو Editor |
| Syntax Diagnostics | Error Nodeهای Parser به Diagnostic تبدیل می‌شوند |
| Style Lint | قواعد اولیه HTML/CSS/JS |
| Format Document | Prettier محلی؛ فقط با فرمان صریح و روی تب فعال |
| Theme | Dark و Light؛ تنظیم مشترک بین سه تب |
| Settings | Line Wrapping، Tab Size، Indent Unit، Theme |

## CSS Color Picker

ماژول `src/editors/codemirror/color-picker.mjs` در Editorهای CSS و HTML یک Widget درون‌خطی کنار مقدارهای رنگ CSS معتبر نمایش می‌دهد. در CSS تشخیص بر پایه Syntax Tree همان زبان است؛ در HTML مقدارهای ویژگی `style` و محتوای تگ `<style>` جداگانه با Parser زبان CSS تحلیل می‌شوند. رشته‌ها، Commentها، متن HTML، سایر Attributeها و محتوای `<script>` به‌عنوان رنگ انتخاب نمی‌شوند. قالب‌های Hex، تابع‌های rgb/rgba و hsl/hsla و نام‌های استاندارد رنگ پشتیبانی می‌شوند.

- مربع رنگ، کنترل بومی `input[type=color]` مرورگر است؛ با کلیک، انتخابگر سیستم/مرورگر باز می‌شود.
- انتخاب رنگ مقدار همان Token را با یک Transaction در همان EditorView جایگزین می‌کند؛ Undo/Redo از History استاندارد CodeMirror استفاده می‌کند.
- کانال Alpha در مقادیر دارای شفافیت حفظ می‌شود؛ انتخابگر بومی فقط رنگ RGB را انتخاب می‌کند.
- در تب HTML، swatch فقط برای CSS داخل `style="..."` و `<style>...</style>` نمایش داده می‌شود؛ CSS توکار HTML با Parser CSS تحلیل می‌شود و تغییر مقدار از طریق Transaction همان HTML EditorView ثبت می‌شود. رنگ‌های متن عادی HTML، Comment، Attributeهای دیگر و Script نادیده گرفته می‌شوند.
- انتخابگر به کتابخانه یا درخواست شبکه‌ای خارجی وابسته نیست.

## Completion و Snippets

منابع تکمیلی از طریق Language Data همان زبان اضافه می‌شوند؛ Completion بومی جایگزین نمی‌شود.

- HTML: html5، form، button، image، link-css، script-js.
- CSS: flex-center، grid-auto، media، transition، visually-hidden.
- JavaScript: dom-ready، event-listener، query-selector، fetch-json، try-catch.
- Browser API receiverها: window، document، navigator، console، localStorage، sessionStorage، location، history، performance.

Completion popup از موتور CodeMirror استفاده می‌کند. Enter پیشنهاد را می‌پذیرد؛ پس از پذیرش Snippet، Tab و Shift+Tab بین Placeholderها حرکت می‌کنند و Escape از حالت Snippet خارج می‌شود. این رفتار موقت است و Tab عادی را در حالت بدون Snippet جایگزین نمی‌کند. پیشنهادهای Browser API در String و Comment نمایش داده نمی‌شوند.

## Emmet

- کلید گسترش: Mod+Alt+E؛ Mod در Windows/Linux برابر Ctrl و در macOS برابر Cmd است.
- فقط در HTML و CSS فعال است؛ JavaScript Extension ندارد.
- در HTML comment، attribute/tag name/value، embedded JavaScript و در CSS comment/string اجرا نمی‌شود.
- Selection غیرخالی را جایگزین نمی‌کند.
- از Tab keymap خود Emmet استفاده نشده تا Snippet placeholder navigation و Tab عادی حفظ شود.
- وابستگی محلی Bundle شده و به CDN وابسته نیست.

## Diagnostics و Lint

src/editors/codemirror/diagnostics.mjs خطاهای Parser را از Syntax Tree استخراج می‌کند و با بازه from/to، شدت error و منبع AlfaCode syntax parser به CodeMirror Lint می‌دهد. این ابزار اعتبارسنجی کامل استاندارد یا اجرای کد نیست.

src/editors/codemirror/style-diagnostics.mjs قواعد اولیه زیر را اجرا می‌کند:

- JavaScript: متغیر استفاده‌نشده در Declarationهای پشتیبانی‌شده، کوتیشن تک در String و سمی‌کالن جاافتاده.
- CSS: کوتیشن تک، Property تکراری در یک Rule و سمی‌کالن انتهایی جاافتاده.
- HTML: Attribute بدون کوتیشن، مقدار تک‌کوتیشن و Attribute تکراری روی یک تگ.

Lint با تأخیر 750ms اجرا می‌شود. تحلیل unused کامل و Scope-aware نیست؛ این قواعد جایگزین ESLint/Stylelint یا اعتبارسنجی جامع نیستند.

## Format Document

src/editors/codemirror/formatter.mjs از Prettier Standalone با Parserهای HTML، PostCSS، Babel و ESTree استفاده می‌کند. تنظیمات اصلی: تورفتگی دو فاصله، عرض 80 ستون، کوتیشن دوتایی، semicolon، trailing comma و LF. Format فقط با دکمه موجود اجرا می‌شود و فقط سند فعال را تغییر می‌دهد.

خروجی قبل از اعمال محاسبه می‌شود؛ در صورت خطای Parser، متن اصلی حفظ می‌شود. تغییر به‌صورت یک تراکنش History مجزا اعمال می‌شود تا یک Undo آن را برگرداند. نگاشت Cursor/Selection در ناحیه بازنویسی‌شده تقریبی است.

## میان‌برهای منبع‌محور

Mod یعنی Ctrl در Windows/Linux و Cmd در macOS. فهرست بر اساس keymapهای فعال سورس است؛ تأیید فیزیکی همه ترکیب‌ها در تمام سیستم‌عامل‌ها انجام‌شده فرض نمی‌شود.

| میان‌بر | عملکرد |
|---|---|
| Mod+A | انتخاب همه |
| Mod+/ | Toggle line comment |
| Alt+A | Toggle block comment |
| Mod+Enter | درج خط خالی |
| Alt+↑/↓ | جابه‌جایی خط |
| Shift+Alt+↑/↓ | کپی خط بالا/پایین |
| Mod+Alt+↑/↓ | افزودن Cursor بالا/پایین |
| Mod+[/] | کاهش/افزایش Indent |
| Shift+Mod+K | حذف خط جاری |
| Shift+Mod+\\ | رفتن به براکت متناظر |
| Alt+L (macOS: Ctrl+L) | انتخاب خط جاری |
| Mod+I | انتخاب Parent Syntax Node |
| Mod+Z | Undo |
| Mod+Y (macOS: Cmd+Shift+Z؛ Linux: Ctrl+Shift+Z) | Redo |
| Mod+U | Undo انتخاب جاری |
| Alt+U (macOS: Cmd+Shift+U) | Redo انتخاب جاری |
| Mod+F | بازکردن Search |
| F3 یا Mod+G | نتیجه بعدی |
| Shift+F3 یا Shift+Mod+G | نتیجه قبلی |
| Mod+Alt+G | Go to Line |
| Mod+D | انتخاب رخداد بعدی |
| Mod+Shift+L | انتخاب همه رخدادها |
| Escape (هنگام Focus روی Search) | بستن Search |
| Ctrl+Space | Completion؛ در macOS: Option+backtick یا Alt+I |
| ↑/↓، Enter، Escape | پیمایش/پذیرش/بستن Completion |
| Tab / Shift+Tab | Placeholder بعدی/قبلی هنگام Snippet |
| Mod+Alt+E | Emmet در HTML/CSS |
| Ctrl+Shift+[ / ] (macOS: Cmd+Alt+[ / ]) | Fold/Unfold ناحیه جاری |
| Ctrl+Alt+[ / ] | Fold/Unfold همه ناحیه‌ها |

میان‌برهای Search فقط روی سند فعال کار می‌کنند؛ جست‌وجوی Cross-tab وجود ندارد.

## محدودیت‌ها و قابلیت‌های خارج از محدوده

در حال حاضر LSP، Semantic Refactoring، Debugger، Git Diff/Merge، Collaboration، Collaborative Cursors، Minimap، Multiple Editor Panes، Read-only Mode، Vim/Emacs Keymap، Indent Guides، Bracket Colorization، Search Across Tabs و زبان‌های مستقل JSON، Markdown، TypeScript/TSX، XML و Python در پیکربندی فعال دیده نمی‌شوند. AI Assistant و اجرای Remote نیز قابلیت‌های محصولی جداگانه‌اند، نه افزونه‌های فعال CodeMirror. افزودن هرکدام نیازمند بررسی وابستگی، آفلاین بودن، UI و تصمیم محصول است.

## تست و کارهای باز

- scripts/test-actions.mjs تست‌های واحد/قراردادی برای Format، Settings، Diagnostics، Completion، Snippet، Emmet و CSS Color Picker دارد.
- Playwright تست‌های live برای CMP، EMM و CLR (CSS/HTML Color Picker) در Web و Standalone دارد. سناریوهای HTML inline style و style block نیز در همین Suite مشترک پوشش داده شده‌اند؛ وضعیت اجرای CI این سناریوها در WO-024 ثبت می‌شود. پنج تست قدیمی CMP/EMM در Run 51803489388 ناموفق بودند و وضعیت آن‌ها همچنان در WO-009/WO-011 پیگیری می‌شود.
- WO-005: تأیید میان‌برها با صفحه‌کلید واقعی و سیستم‌عامل/مرورگر هدف باقی است.
- WO-008: ورودی نامعتبر، عدم تغییر Bufferهای غیرفعال و History independence نیازمند تأیید بیشتر است.
- WO-009: popup، Enter، تمام زبان‌ها و Tab/Shift+Tab در Web و Standalone باید در مرورگر تأیید شوند.
- WO-010: همه چهار تنظیم، Tooltip/visual states و تم‌ها نیازمند تأیید بصری هستند.
- WO-011: Emmet در HTML/CSS و guardهای Context باید در Web/Standalone به‌صورت زنده تأیید شوند.

## منابع سورس

src/editors/codemirror/، src/editors/editor-manager.js، src/editor/index.html، src/scripts/actions/ui-actions.js، src/styles/tokens/colors.css، scripts/test-actions.mjs، tests/e2e/support/core-suite.js.
