# Alfa-Code — فهرست جامع قابلیت‌های CodeMirror 6 و نقشه‌راه فعال‌سازی

**مخزن:** `alfamaniya/Alfacodenow`  
**شاخه:** `main`  
**تاریخ بازبینی:** 2026-12-22  
**Commit مبنای بازبینی:** `b109dd6429a03fe60073c2ed75885cde5e97846e`

**فایل‌های بررسی‌شده:**
- `src/editors/codemirror/index.js`
- `src/editors/editor-manager.js`
- `src/editors/codemirror/styles.css`
- `src/editor/index.html`
- `src/header/index.html`
- `src/scripts/actions/editor-actions.js`
- `src/scripts/actions/ui-actions.js`
- `src/scripts/actions/project-actions.js`
- `src/scripts/actions/file-actions.js`
- `package.json` و `package-lock.json`
- `scripts/build.mjs`

---

## 1. هدف و محدوده این سند

این سند قابلیت‌های مهم پلتفرم **CodeMirror 6** را در چهار سطح بررسی می‌کند:

1. قابلیت‌هایی که همین حالا در پیکربندی Alfa-Code فعال هستند.
2. قابلیت‌هایی که موتور یا بخشی از آن‌ها فعال است، اما اتصالشان به UI یا منطق برنامه کامل نیست.
3. قابلیت‌هایی که CodeMirror یا افزونه‌های رسمی آن ارائه می‌کنند، اما هنوز در پروژه پیکربندی نشده‌اند.
4. قابلیت‌هایی که متعلق به ابزارها و سرویس‌های بیرونی هستند و نباید آن‌ها را قابلیت داخلی CodeMirror فرض کرد.

دامنه سند شامل هسته CodeMirror 6، بسته‌های رسمی خانواده `@codemirror`، بسته‌های زبان مورداستفاده و قابلیت‌های متداول توسعه یک ویرایشگر کد است. اکوسیستم افزونه‌های شخص ثالث بسیار گسترده است؛ بنابراین این سند به‌جای ادعای فهرست‌کردن تک‌تک افزونه‌های موجود، قابلیت‌های اصلی و مهمی را که برای Alfa-Code ارزش عملی دارند پوشش می‌دهد.

### تعریف وضعیت‌ها

| وضعیت | تعریف |
|---|---|
| **فعال در سورس** | افزونه یا قابلیت در پیکربندی فعلی وجود دارد. این وضعیت به‌تنهایی به معنی تست دستی در مرورگر نیست. |
| **فعال، با یکپارچه‌سازی ناقص** | موتور قابلیت وجود دارد، اما اتصال آن به کنترل‌های برنامه، تنظیمات یا گردش‌کار کامل نیست. |
| **غیرفعال** | در پیکربندی فعلی فعال نشده یا پیاده‌سازی لازم آن وجود ندارد. |
| **بیرون از محدوده CodeMirror** | به منطق سطح برنامه، سرویس خارجی یا ابزار دیگری نیاز دارد و نباید به‌عنوان قابلیت داخلی CodeMirror معرفی شود. |

**محدودیت ارزیابی:** این بازبینی مبتنی بر سورس، وابستگی‌ها و مسیر Build است. در این سند ادعای تست دستی همه قابلیت‌ها در مرورگر یا همه دستگاه‌ها مطرح نمی‌شود.

---

## 2. وضعیت فعلی اتصال CodeMirror در Alfa-Code

### 2.1 نسخه‌ها و وابستگی‌ها

نسخه‌های ثبت‌شده در Lockfile در زمان این بازبینی:

| بسته | نسخه ثبت‌شده | نقش |
|---|---:|---|
| `codemirror` | 6.0.2 | بسته تجمیعی و پیکربندی پایه CodeMirror |
| `@codemirror/lang-html` | 6.4.12 | تحلیل و پشتیبانی زبان HTML |
| `@codemirror/lang-css` | 6.3.1 | تحلیل و پشتیبانی زبان CSS |
| `@codemirror/lang-javascript` | 6.2.5 | تحلیل و پشتیبانی زبان JavaScript |
| `@codemirror/theme-one-dark` | 6.1.3 | تم One Dark |
| `@codemirror/autocomplete` | 6.20.4 | تکمیل خودکار؛ وابستگی غیرمستقیم |
| `@codemirror/commands` | 6.11.2 | دستورات و تاریخچه؛ وابستگی غیرمستقیم |
| `@codemirror/search` | 6.7.3 | جست‌وجو؛ وابستگی غیرمستقیم |
| `@codemirror/language` | 6.13.1 | دسترسی به Syntax Tree؛ وابستگی مستقیم |
| `@codemirror/lint` | 6.9.8 | تولید و نمایش Diagnostic؛ وابستگی مستقیم |
| `esbuild` | 0.28.2 | Bundle کردن نسخه وب و Standalone |

وجود یک بسته در Lockfile الزاماً به معنی فعال بودن تمام قابلیت‌های آن نیست. در Alfa-Code هم Syntax Diagnostics و هم مجموعه اولیه‌ای از قواعد Style Lint محلی فعال‌اند؛ این قواعد جایگزین اعتبارسنجی کامل HTML، تحلیل Type یا بررسی جامع دسترس‌پذیری نیستند.

### 2.2 پیکربندی واقعی Editor

فایل `src/editors/codemirror/index.js` این موارد را وارد می‌کند:

- `EditorView` و `basicSetup` از بسته `codemirror`
- تابع `html()` از `@codemirror/lang-html`
- تابع `css()` از `@codemirror/lang-css`
- تابع `javascript()` از `@codemirror/lang-javascript`
- تم `oneDark` از `@codemirror/theme-one-dark`

آرایه Extensionهای هر Editor شامل موارد زیر است:

1. `basicSetup`
2. Extension زبان انتخاب‌شده برای HTML یا CSS یا JavaScript
3. تم `oneDark`
4. یک `EditorView.updateListener` اختصاصی برای انتقال تغییرات سند به لایه برنامه

در حال حاضر سه نمونه مستقل CodeMirror برای سه سند HTML، CSS و JavaScript ساخته می‌شود.

### 2.3 یکپارچه‌سازی با معماری Alfa-Code

- CodeMirror تنها موتور فعال ویرایشگر است.
- هر نمونه به یک Textarea پنهان متناظر متصل است.
- تغییرات CodeMirror به Textarea و رویدادهای برنامه منتقل می‌شود.
- لایه برنامه از این Bufferها برای ذخیره‌سازی و Live Preview استفاده می‌کند.
- مدیر ویرایشگر فعلاً متدهای عمومی `init`، `setMode`، `getMode`، `syncFromBuffers` و `refresh` را در اختیار برنامه می‌گذارد.
- مدیر ویرایشگر APIهای `undo` و `redo`، وضعیت دکمه‌ها و باز/بسته‌کردن Search Panel را در اختیار لایه برنامه می‌گذارد. رفتار Reset پروژه نیز در سطح Alfa-Code به‌صورت یک Undo/Redo هماهنگ بین سه Buffer پیاده‌سازی شده است؛ این قابلیت از History مستقل هر سند جداست.
- Build با esbuild انجام می‌شود. فایل Standalone باید تمام کد و CSS لازم را داخل خود داشته باشد و برای قابلیت‌های CodeMirror به CDN یا اینترنت وابسته نباشد.

### 2.4 محدودیت‌هایی که در تمام توسعه‌ها باید رعایت شوند

- UI برنامه انگلیسی باقی بماند.
- چیدمان، اندازه، موقعیت و ترتیب اجزای فعلی بدون تأیید صریح تغییر نکند.
- قابلیت جدید تا حد امکان از طریق میان‌بر، API داخلی یا کنترل موجود در دسترس قرار گیرد.
- اگر قابلیت جدید به پنل، دکمه یا فضای بصری تازه نیاز دارد، پیش از تغییر UI باید تصمیم محصول گرفته شود.
- تمام وابستگی‌های موردنیاز نسخه Standalone باید در Build محلی Bundle شوند.
- قابلیت‌های جدید در ماژول‌های مستقل زیر `src/editors/codemirror/` پیاده‌سازی شوند و منطق اختصاصی CodeMirror به فایل‌های عمومی برنامه نشت نکند.

---

## 3. خلاصه وضعیت فعلی

| حوزه | وضعیت در Alfa-Code | توضیح |
|---|---|---|
| ویرایش متن و مدیریت سند | فعال | هسته EditorView فعال است. |
| HTML، CSS و JavaScript | فعال | سه Language Extension مجزا استفاده می‌شود. |
| Syntax Highlighting | فعال | Parser زبان‌ها و Highlight Style فعال‌اند. |
| شماره خطوط و Gutter | فعال | از Basic Setup می‌آیند. |
| Undo / Redo با صفحه‌کلید | فعال | History و History Keymap فعال‌اند. |
| دکمه‌های ظاهری Undo / Redo | فعال | به History سند فعال متصل‌اند؛ Reset پروژه یک عملیات هماهنگ سه‌سندی دارد. |
| Find / Replace داخلی CodeMirror | فعال | از Search Keymap و پنل داخلی CodeMirror قابل دسترسی است. |
| دکمه Search در Header | فعال | دکمه موجود، Search Panel داخلی CodeMirror را برای سند فعال باز/بسته می‌کند. |
| Go to Line | فعال | میان‌بر Search Keymap آن را فراهم می‌کند. |
| Multiple Cursors | فعال | چند انتخاب و انتخاب رخداد بعدی فعال‌اند. |
| Code Folding پایه | فعال | Fold Gutter و Fold Keymap فعال‌اند. |
| Autocomplete پایه و اختصاصی | فعال، نسخه اولیه | موتور و پیشنهادهای بومی زبان حفظ شده‌اند؛ منبع محلی Browser API برای JavaScript و Snippetهای اختصاصی HTML/CSS/JS به آن اضافه شده‌اند. |
| Parser-based Syntax Diagnostics | فعال، نسخه پایه | Error Nodeهای Parserهای HTML/CSS/JavaScript به Diagnostic محلی تبدیل می‌شوند؛ قواعد Style Lint هنوز فعال نیستند. |
| HTML/CSS/JS Style Linting | فعال، مجموعه اولیه | هشدارهای محلی برای متغیر استفاده‌نشده، کوتیشن و سمی‌کالن در JavaScript؛ کوتیشن، Property تکراری و سمی‌کالن انتهایی در CSS؛ و Attribute بدون کوتیشن/تکراری در HTML. |
| Formatting | فعال، نسخه اولیه | دکمه صریح Format document با Prettier محلی برای HTML/CSS/JS؛ تأیید دستی UI همچنان باقی است. |
| Line Wrapping | غیرفعال | Extension مربوط به Wrap فعال نشده است. |
| تنظیمات قابل‌تغییر Editor | غیرفعال | تنظیمات کاربری برای Tab Size، Indent و Theme وجود ندارد. |
| Snippets اختصاصی | فعال، نسخه اولیه | کاتالوگ HTML/CSS/JS با Tab Stop فعال است؛ Emmet همچنان غیرفعال است. |
| Vim / Emacs | غیرفعال | Keymap جایگزین پیکربندی نشده است. |
| Minimap و Indent Guides | غیرفعال | Extension یا ماژول مربوط وجود ندارد. |
| Diff و Merge | غیرفعال | گردش‌کار مقایسه نسخه‌ها پیاده نشده است. |
| LSP و Semantic Intelligence | غیرفعال | Language Server یا تحلیل معنایی متصل نیست. |
| Collaboration | غیرفعال | هماهنگ‌کننده و زیرساخت هم‌زمانی وجود ندارد. |

---

## 4. قابلیت‌هایی که اکنون فعال هستند

فهرست این بخش بر اساس Extensionهای واقعی Basic Setup و Language Extensionهای پروژه تنظیم شده است.

### 4.1 هسته ویرایش متن و مدیریت سند

| قابلیت | وضعیت | شرح |
|---|---|---|
| ایجاد و نگهداری Document State | فعال | وضعیت متن هر سند در EditorState نگهداری می‌شود. |
| ویرایش متن | فعال | ورود، حذف و جایگزینی متن از طریق EditorView انجام می‌شود. |
| حرکت Cursor | فعال | حرکت استاندارد مکان‌نما در متن وجود دارد. |
| انتخاب متن | فعال | انتخاب یک یا چند بازه از متن پشتیبانی می‌شود. |
| Multiple Selections | فعال | امکان نگهداری چند Selection در یک سند از طریق Basic Setup روشن است. |
| Multiple Cursors از طریق انتخاب رخداد بعدی | فعال | میان‌بر انتخاب رخداد بعدی متن انتخاب‌شده در Search Keymap وجود دارد. |
| Rectangular Selection | فعال | انتخاب مستطیلی متن فعال است. |
| Crosshair Cursor | فعال | همراه انتخاب مستطیلی، مکان‌نما به‌صورت Crosshair نمایش داده می‌شود. |
| Draw Selection | فعال | CodeMirror نحوه نمایش Selection را مدیریت می‌کند. |
| Drop Cursor | فعال | هنگام Drag & Drop متن، مکان درج نشان داده می‌شود. |
| Document Transactions | فعال | تغییرات سند از مسیر Transactionهای CodeMirror انجام می‌شوند. |
| Document Change Listener | فعال | Listener اختصاصی تغییرات سند را به Bufferهای Alfa-Code منتقل می‌کند. |
| سه Document مستقل | فعال | HTML، CSS و JavaScript نمونه و وضعیت جداگانه دارند. |

### 4.2 خطوط، پیمایش و نمایش

| قابلیت | وضعیت | شرح |
|---|---|---|
| Line Numbers | فعال | شماره خطوط نمایش داده می‌شود. |
| Gutter | فعال | ناحیه کناری برای شماره و نشانگرهای خطوط فعال است. |
| Active Line Highlight | فعال | خط محل Cursor برجسته می‌شود. |
| Active Line Gutter Highlight | فعال | Gutter خط فعال نیز برجسته می‌شود. |
| Special Character Highlighting | فعال | کاراکترهای خاص یا نامرئی قابل تشخیص می‌شوند. |
| Selection Match Highlighting | فعال | نمونه‌های متن انتخاب‌شده در سند برجسته می‌شوند. |
| Vertical Scrolling | فعال | محتوای سند در ناحیه Editor قابل پیمایش است. |
| Syntax-aware Folding | فعال | قابلیت Fold در صورت وجود اطلاعات نحوی مناسب از Parser زبان استفاده می‌کند. |
| Fold Gutter | فعال | کنترل‌های پایه Fold در Gutter فعال‌اند. |
| Fold Keymap | فعال | کلیدهای میان‌بر Fold/Unfold پایه وجود دارند. |
| Focus Styling | فعال | وضعیت Focus در CSS پروژه استایل دارد. |

### 4.3 تاریخچه و فرمان‌های ویرایش

| قابلیت | وضعیت | شرح |
|---|---|---|
| History Engine | فعال | History داخلی CodeMirror برای هر نمونه Editor فعال است. |
| Undo | فعال | فرمان Undo و میان‌بر استاندارد آن فعال است. |
| Redo | فعال | فرمان Redo و میان‌بر استاندارد آن فعال است. |
| History Keymap | فعال | میان‌برهای تاریخچه از Basic Setup می‌آیند. |
| Default Keymap | فعال | کلیدهای عمومی ویرایش و پیمایش CodeMirror فعال‌اند. |
| Close Brackets | فعال | بستن خودکار جفت براکت‌ها و کوتیشن‌ها فعال است. |
| Close Brackets Keymap | فعال | رفتارهای صفحه‌کلیدی مرتبط با جفت براکت‌ها فعال‌اند. |
| Bracket Matching | فعال | براکت متناظر با مکان‌نما برجسته می‌شود. |
| Indent on Input | فعال | برخی ورودی‌های نحوی باعث تنظیم مجدد تورفتگی خط می‌شوند. |
| Completion Keymap | فعال | میان‌برهای کار با پنجره Completion فعال‌اند. |

**تفاوت مهم History و دکمه‌های UI:** History داخلی و میان‌برهای Undo/Redo برای هر سند فعال‌اند و دکمه‌های Toolbar نیز به فرمان‌های آن متصل شده‌اند. Reset کل پروژه در لایه Alfa-Code یک عملیات هماهنگ است تا یک Undo یا Redo هر سه Buffer را با هم بازیابی یا خالی کند. تاریخچه CodeMirror حافظه‌ای است و به معنی ذخیره تاریخچه پس از Reload نیست.

**محدودیت مهم برای پیاده‌سازی بعدی:** مدیر فعلی می‌تواند Buffer را به‌صورت برنامه‌ای با جایگزینی متن کامل به CodeMirror منتقل کند. قبل از اتصال دکمه‌های Undo/Redo باید رفتار History برای Paste، Import، Clear، Reset و Sync از Textarea آزمایش شود تا یک عملیات برنامه‌ای به تعداد زیادی مرحله Undo تبدیل نشود یا تاریخچه به‌طور ناخواسته تغییر نکند.

### 4.4 جست‌وجو و پیمایش متنی — اصلاح‌شده

این بخش در نسخه قبلی سند به‌اشتباه به‌عنوان قابلیت غیرفعال معرفی شده بود. Basic Setup شامل `searchKeymap` و `highlightSelectionMatches` است. فرمان `openSearchPanel` در صورت نیاز Search State را نیز به‌طور خودکار فعال می‌کند.

| قابلیت | وضعیت | شرح |
|---|---|---|
| Find در سند جاری | فعال | پنل داخلی Search با میان‌بر باز می‌شود. |
| Replace در سند جاری | فعال | پنل داخلی دارای فیلد Replace و فرمان‌های Replace و Replace All است. |
| Find Next / Previous | فعال | فرمان رفتن به رخداد بعدی و قبلی وجود دارد. |
| Match Case | فعال | گزینه حساسیت به حروف در پنل جست‌وجو وجود دارد. |
| Regular Expression Search | فعال | جست‌وجوی Regex در پنل داخلی پشتیبانی می‌شود. |
| Whole Word Search | فعال | محدودکردن جست‌وجو به کلمه کامل وجود دارد. |
| Select All Matches | فعال | امکان انتخاب تمام رخدادهای عبارت جست‌وجو وجود دارد. |
| Highlight Selection Matches | فعال | تطبیق‌های متن انتخاب‌شده برجسته می‌شوند. |
| Go to Line | فعال | میان‌بر مربوط به `gotoLine` در Search Keymap قرار دارد. |
| Select Next Occurrence | فعال | می‌توان رخداد بعدی Selection را به Selectionهای سند اضافه کرد. |
| Search History چندموردی | غیرفعال | پنل، عبارت جاری را نگه می‌دارد؛ اما سابقه چندجست‌وجویی مستقل و قابل مرور در پیکربندی فعلی تعریف نشده است. |
| Search Across Tabs | غیرفعال | جست‌وجوی یکپارچه در هر سه سند به منطق سطح Alfa-Code نیاز دارد. |

میان‌برهای اصلی Search Keymap:

| میان‌بر | عملکرد |
|---|---|
| `Mod-F` | بازکردن Search Panel |
| `F3` یا `Mod-G` | نتیجه بعدی |
| `Shift-F3` یا `Shift-Mod-G` | نتیجه قبلی |
| `Mod-Alt-G` | Go to Line |
| `Mod-D` | انتخاب رخداد بعدی متن انتخاب‌شده |
| `Mod-Shift-L` | انتخاب رخدادهای متن انتخاب‌شده |

در این جدول، `Mod` به معنی Ctrl در Windows/Linux و Cmd در macOS است.

**نکته یکپارچه‌سازی:** قابلیت Find/Replace در خود CodeMirror فعال است، اما دکمه Search موجود در Header هنوز از طریق کدهای بررسی‌شده به Search Panel متصل نشده است. بنابراین نباید «جست‌وجوی CodeMirror» را با «اتصال دکمه Search برنامه» یکی دانست.

### 4.5 زبان‌ها، Parser و هوشمندی نحوی

| قابلیت | وضعیت | شرح |
|---|---|---|
| HTML Parsing | فعال | از `@codemirror/lang-html` استفاده می‌شود. |
| CSS Parsing | فعال | از `@codemirror/lang-css` استفاده می‌شود. |
| JavaScript Parsing | فعال | از `@codemirror/lang-javascript` استفاده می‌شود. |
| Lezer Syntax Tree | فعال | بسته‌های زبان، ساختار نحوی سند را در اختیار CodeMirror می‌گذارند. |
| Syntax Highlighting | فعال | اطلاعات Parser و Highlight Style برای نمایش رنگی Syntax استفاده می‌شوند. |
| Language-aware Indentation | فعال | قواعد زبان در تورفتگی برخی خطوط مشارکت دارند. |
| HTML Embedded CSS/JS Parsing | فعال | HTML Language Support مناطق پشتیبانی‌شده CSS و JavaScript را به‌عنوان زبان تو‌در‌تو تشخیص می‌دهد. |
| HTML Completion | فعال | تکمیل پایه تگ‌ها و Attributeهای شناخته‌شده توسط Language Data فراهم است. |
| CSS Completion | فعال | داده‌های زبانی CSS برای تکمیل Property و Value استفاده می‌شوند. |
| JavaScript Completion | فعال، پایه | Autocomplete فعال است؛ اما Symbolهای اختصاصی پروژه، تحلیل کامل Type و اطلاعات Language Server وجود ندارد. |
| Parser Error Nodes | فعال در لایه Parser | Parser می‌تواند نواحی خطادار نحوی را در Syntax Tree مشخص کند؛ اما این موارد هنوز به Diagnosticهای قابل مشاهده برای کاربر تبدیل نشده‌اند. |
| Type Checking | غیرفعال | Compiler یا تحلیلگر نوع متصل نیست. |
| Definition / References | غیرفعال | Symbol Resolution یا Language Server وجود ندارد. |

**توضیح:** Syntax Highlighting، Parser و Type Checking سه قابلیت متفاوت هستند. رنگی‌شدن Syntax تضمین نمی‌کند کد از نظر منطقی یا نوع داده صحیح باشد.

### 4.6 تکمیل خودکار و پیشنهادهای کد

| قابلیت | وضعیت | شرح |
|---|---|---|
| Autocomplete Engine | فعال | `autocompletion()` در Basic Setup فعال است. |
| Completion Popup | فعال | پنجره پیشنهادها و کلیدهای پیمایش آن فراهم است. |
| Language Completion Data | فعال | بسته‌های HTML، CSS و JavaScript داده‌های زبان خود را فراهم می‌کنند. |
| Custom Completion Sources | فعال، محدود | منابع جداگانه HTML/CSS/JS اضافه شده‌اند؛ Browser APIهای رایج JavaScript در Context گیرنده‌های شناخته‌شده پیشنهاد می‌شوند. Completion توابع پروژه و Symbolهای Bufferهای دیگر هنوز وجود ندارد. |
| Custom Snippets | فعال، نسخه اولیه | Snippetهای HTML/CSS/JS با نام، توضیح و Placeholder/Tab Stop؛ تأیید دستی تعامل هنوز لازم است. |
| Signature Help | غیرفعال | راهنمای پارامترها و امضای توابع پیاده نشده است. |
| Hover Documentation | غیرفعال | راهنمای مستندات هنگام Hover تنظیم نشده است. |
| Code Actions | غیرفعال | پیشنهاد اصلاح یا عملیات وابسته به Diagnosticها فعال نیست. |

### 4.7 Theme و اتصال به برنامه

| قابلیت | وضعیت | شرح |
|---|---|---|
| One Dark Theme | فعال | هر سه Editor از `oneDark` استفاده می‌کنند. |
| Editor Host CSS | فعال | اندازه، فونت، فاصله خطوط، Gutter و Focus در فایل CSS اختصاصی تنظیم شده‌اند. |
| Textarea Bridge | فعال | Textareaهای موجود برای سازگاری با منطق فعلی برنامه نگه داشته شده‌اند. |
| LocalStorage Persistence | فعال در لایه برنامه | Bufferها به کمک منطق Alfa-Code ذخیره می‌شوند، نه توسط خود CodeMirror. |
| Live Preview | فعال در لایه برنامه | تغییر Bufferها به سیستم Preview منتقل می‌شود. |
| Standalone Offline Bundle | فعال در Build | کد CodeMirror و CSS آن در خروجی محلی و Standalone قرار می‌گیرند. |
| Theme Switching | غیرفعال | فقط One Dark تنظیم شده و انتخاب تم از طرف کاربر وجود ندارد. |
| Editor Preference Persistence | غیرفعال | تنظیمات اختصاصی CodeMirror برای هر کاربر تعریف نشده‌اند. |

### 4.8 قابلیت‌های پلتفرمی CodeMirror

CodeMirror 6 به‌عنوان یک پلتفرم قابلیت‌های دیگری هم در سطح View و State دارد. برخی از این قابلیت‌ها بدون نیاز به فعال‌کردن یک دکمه مستقل، در خود کتابخانه تعبیه شده‌اند؛ بااین‌حال تضمین کیفیت آن‌ها در Alfa-Code به تست مرورگر و CSS پروژه نیاز دارد.

| قابلیت پلتفرمی | وضعیت ارزیابی | توضیح |
|---|---|---|
| Viewport-based Rendering | فعال در هسته | View برای نمایش سندهای بزرگ، بخش قابل مشاهده را مدیریت می‌کند؛ کارایی واقعی باید با سندهای بزرگ سنجیده شود. |
| Bidirectional Text (BiDi) | پشتیبانی پایه کتابخانه | متن‌های ترکیبی راست‌به‌چپ و چپ‌به‌راست را پشتیبانی می‌کند؛ تست متن فارسی، انگلیسی، پرانتز و اعداد در پروژه لازم است. |
| Keyboard Accessibility | پشتیبانی پایه کتابخانه | تعامل صفحه‌کلیدی در معماری CodeMirror وجود دارد؛ دسترس‌پذیری کل برنامه جداگانه باید ارزیابی شود. |
| Screen Reader Support | پشتیبانی پایه کتابخانه | ساختار دسترس‌پذیر در خود کتابخانه فراهم است؛ تست با Screen Reader انجام نشده است. |
| Mobile Editing | پشتیبانی پایه کتابخانه | از تعامل ورودی و Selection بومی پلتفرم استفاده می‌کند؛ تجربه موبایل Alfa-Code هنوز نیازمند تست است. |
| IME / Input Composition | پشتیبانی پایه کتابخانه | مسیرهای ورود متنی مرورگر را پشتیبانی می‌کند؛ باید با کیبوردهای واقعی آزمایش شود. |
| Theme API | فعال به‌عنوان قابلیت پلتفرم | امکان ساخت Theme اختصاصی وجود دارد؛ در پروژه فقط One Dark استفاده شده است. |
| Decorations / Widgets | در دسترس، استفاده نشده | زیرساخت ساخت Highlight، Widget و Decoration سفارشی وجود دارد. |
| Gutter API | در دسترس، استفاده پایه فعال | Gutter شماره خطوط و Fold استفاده شده؛ Markerهای اختصاصی هنوز اضافه نشده‌اند. |
| Panels / Tooltips | در دسترس، استفاده محدود | Search Panel داخلی استفاده می‌شود؛ پنل‌ها و Tooltipهای اختصاصی پروژه تعریف نشده‌اند. |
| Facets / State Fields / Compartments | در دسترس، استفاده اختصاصی محدود | زیرساخت توسعه و پیکربندی پویا وجود دارد؛ معماری فعلی از آن برای تنظیمات کاربری استفاده نمی‌کند. |

---

## 5. قابلیت‌های غیرفعال یا ناقص

### 5.1 تشخیص خطا، Lint و Diagnostics

| قابلیت | وضعیت | کار لازم |
|---|---|---|
| Diagnostic Infrastructure | فعال، نسخه پایه | `linter()` به Parser Error Nodeهای هر زبان متصل شده است. |
| Error / Warning Markers | فعال برای Syntax Error | خطاهای Parser با Severity برابر `error` و محدوده متن مشخص نمایش داده می‌شوند؛ Warningهای Style هنوز وجود ندارند. |
| Lint Gutter | غیرفعال | عمداً اضافه نشده تا عرض Gutter و چیدمان Editor تغییر نکند. |
| Diagnostic Tooltip | فعال | پیام Syntax Diagnostic از Tooltip داخلی CodeMirror قابل مشاهده است. |
| Diagnostic Panel | غیرفعال | پنل جدید یا Auto Panel فعال نشده؛ نمایش خطا به نشانگر متن و Tooltip محدود است. |
| JavaScript Style Linting | فعال، مجموعه اولیه | متغیر استفاده‌نشده در VariableDeclaration، کوتیشن تک در String و سمی‌کالن جاافتاده در Variable/Expression Statement هشدار می‌گیرد؛ نام‌های با پیشوند `_` مستثنا هستند. |
| CSS Style Linting | فعال، مجموعه اولیه | کوتیشن تک در String، Property تکراری در یک RuleSet و نبود سمی‌کالن بعد از آخرین Declaration هشدار می‌گیرد. |
| HTML Validation | غیرفعال، فراتر از Parser | Parser Syntax Errorها را گزارش می‌کند؛ اعتبارسنجی معنایی/استاندارد کامل HTML انجام نمی‌شود. |
| Accessibility Audit | غیرفعال | بررسی مستقل HTML/DOM و قواعد دسترس‌پذیری |
| Type Checking | غیرفعال | افزودن ابزار تحلیل نوع یا Language Server |

**نکته دقیق درباره Basic Setup و Diagnostics:** کلیدهای میان‌بر lint در Basic Setup از قبل وجود دارند. Alfa-Code اکنون `linter()` را برای Syntax Errorهای Parser و Style Warningهای محلی فعال کرده است؛ `lintGutter()` و پنل خودکار اضافه نشده‌اند تا چیدمان فعلی حفظ شود. قواعد Style فعلی مجموعه‌ای اولیه و محدود هستند، نه جایگزین Linterهای جامع استاندارد.

### 5.2 Formatting و تغییر ساختار کد

| قابلیت | وضعیت | کار لازم |
|---|---|---|
| Format Document | غیرفعال | انتخاب Formatter و اتصال آن به فرمان Editor |
| Format Selection | غیرفعال | Formatter با پشتیبانی از محدوده یا راهکار امن انتخاب متن |
| Format on Save | غیرفعال | تعریف مفهوم Save و زمان اجرای Formatter |
| Format on Paste | غیرفعال | مدیریت Paste و تست حفظ Selection |
| Auto Indent on Paste | غیرفعال | رفتار `indentOnInput` معادل مرتب‌سازی متن Pasteشده نیست. |
| Configurable Tab Size | غیرفعال | تنظیم `tabSize` |
| Configurable Indent Unit | غیرفعال | تنظیم `indentUnit` |
| Trailing Whitespace Cleanup | غیرفعال | فرمان حذف فاصله‌های انتهای خطوط |
| Sort Imports | غیرفعال | ابزار تبدیل AST یا Formatter مناسب |
| Code Transformations | غیرفعال | تعریف فرمان‌های تبدیل و اصلاح کد |

### 5.3 ناوبری پیشرفته و فرمان‌های ویرایش

| قابلیت | وضعیت | کار لازم |
|---|---|---|
| Go to Line | فعال | در Search Keymap وجود دارد؛ فقط مستندسازی و تست میان‌بر لازم است. |
| Search / Replace در سند جاری | فعال | پنل داخلی وجود دارد؛ اتصال دکمه Header ناقص است. |
| Search Across Tabs | غیرفعال | جست‌وجوی سراسری در HTML/CSS/JS در سطح Alfa-Code پیاده شود. |
| Search History چندموردی | غیرفعال | نگهداری و نمایش تاریخچه جست‌وجو |
| Comment / Uncomment Commands | غیرفعال در پیکربندی فعلی | افزودن `commentKeymap` و تست زبان‌ها |
| Fold All / Unfold All Workflow | غیرفعال / ناقص | فرمان‌های گروهی و مسیر دسترسی تعریف شوند. |
| Symbol Navigation | غیرفعال | نیازمند اطلاعات Symbol یا Language Server |
| Go to Definition | غیرفعال | نیازمند Symbol Resolution |
| Find References | غیرفعال | نیازمند ایندکس Symbol |
| Rename Symbol | غیرفعال | نیازمند تحلیل معنایی و ویرایش چندبازه‌ای امن |

### 5.4 تکمیل هوشمند

| قابلیت | وضعیت | کار لازم |
|---|---|---|
| Alfa-Code Completion Sources | فعال، پایه | منابع اختصاصی زبان‌ها در ماژول‌های جداگانه؛ API عمومی اختصاصی برنامه تعریف نشده است. |
| Browser API Completion | فعال، محدود | پیشنهادهای هدفمند window، document، navigator، console، Storage، location، history و performance در JavaScript. |
| Cross-buffer Symbol Completion | غیرفعال | دسترسی به متغیرها و توابع تعریف‌شده در Bufferهای دیگر |
| Snippets | فعال، نسخه اولیه | Snippetهای HTML/CSS/JS با Tab Stop و توضیح؛ فهرست قابل گسترش است. |
| Emmet | غیرفعال | افزودن Adapter مناسب برای HTML و CSS |
| Signature Help | غیرفعال | اتصال اطلاعات پارامترها |
| Hover Documentation | غیرفعال | منبع مستندات و Tooltip |
| Quick Fixes | غیرفعال | اتصال Actionهای اصلاح به Diagnosticها |

### 5.5 نمایش و تنظیمات Editor

| قابلیت | وضعیت | کار لازم |
|---|---|---|
| Line Wrapping | غیرفعال | اضافه‌کردن `EditorView.lineWrapping` |
| Read-only Mode | غیرفعال | تنظیم `EditorState.readOnly` و در صورت نیاز `EditorView.editable` |
| Disabled / Locked Editor State | غیرفعال | تعریف حالت قفل در API مدیر و UI |
| Minimap | غیرفعال | افزونه جداگانه؛ بررسی کارایی و سازگاری موبایل |
| Indent Guides | غیرفعال | Decoration یا افزونه اختصاصی |
| Column Ruler | غیرفعال | Decoration یا افزونه اختصاصی |
| Bracket Pair Colorization | غیرفعال | افزونه رنگ‌آمیزی عمق براکت‌ها |
| Custom Whitespace Controls | ناقص | نمایش پایه کاراکترهای خاص وجود دارد؛ تنظیم قابل‌تغییر برای کاربر وجود ندارد. |
| Theme Selection | غیرفعال | انتخاب Theme و ذخیره Preference |
| Font Preferences | غیرفعال | تنظیم Font Family و Font Size |
| Vim Keymap | غیرفعال | افزودن Keymap اختیاری Vim |
| Emacs Keymap | غیرفعال | افزودن Keymap اختیاری Emacs |
| Custom Alfa-Code Keymap | ناقص | فرمان‌های اختصاصی پروژه در یک Keymap مستقل ثبت شوند. |
| Fullscreen Editor | غیرفعال | طراحی و پیاده‌سازی حالت تمام‌صفحه |
| Multiple Editor Panes | غیرفعال در UI | CodeMirror امکان ساخت چند View را می‌دهد؛ رابط فعلی فقط سه تب زبانی دارد. |

### 5.6 زبان‌های بیشتر

| قابلیت | وضعیت | کار لازم |
|---|---|---|
| JSON | غیرفعال | افزودن `@codemirror/lang-json` |
| Markdown | غیرفعال | افزودن Language Support مناسب Markdown |
| TypeScript | غیرفعال در تنظیم فعلی | فعال‌کردن حالت TypeScript در Language Extension جاوااسکریپت و بررسی نیازهای پروژه |
| JSX / TSX Workflow | غیرفعال / نیازمند بررسی | فعال‌سازی و تست Parser و Completion مناسب |
| XML مستقل | غیرفعال | در صورت نیاز افزودن Language Support |
| Python و سایر زبان‌ها | غیرفعال | افزودن Language Package یا Parser مستقل برای هر زبان |

### 5.7 قابلیت‌های پیشرفته و یکپارچه‌سازی بیرونی

| قابلیت | وضعیت | توضیح |
|---|---|---|
| Git Diff | غیرفعال | می‌توان بسته رسمی `@codemirror/merge` را ارزیابی کرد؛ اما پروژه باید نسخه مبنا را تأمین کند. |
| Merge Conflict Resolution | غیرفعال | نیازمند مدل داده و گردش‌کار حل تعارض است. |
| Document Version History | غیرفعال | LocalStorage فعلی فقط آخرین Bufferها را ذخیره می‌کند؛ تاریخچه نسخه نیست. |
| Collaboration | غیرفعال | بسته `@codemirror/collab` به‌تنهایی سرور و هماهنگ‌کننده هم‌زمانی را ایجاد نمی‌کند. |
| Collaborative Cursors | غیرفعال | به Presence و وضعیت کاربران نیاز دارد. |
| LSP | غیرفعال | به Client و Language Server نیاز دارد. |
| Semantic Refactoring | غیرفعال | به تحلیل معنایی یا LSP نیاز دارد. |
| AI Assistant | خارج از محدوده CodeMirror | نیازمند ارائه‌دهنده AI، سیاست حفظ حریم خصوصی و تأیید کاربر است. |
| Remote Code Execution | خارج از محدوده CodeMirror | اجرای کد وظیفه Preview یا سرویس اجرای جداگانه است. |
| Debugger / Breakpoints | خارج از محدوده فعلی | به Debug Adapter و محیط اجرا نیاز دارد. |
| Browser DevTools | خارج از محدوده CodeMirror | یکپارچه‌سازی سطح مرورگر/برنامه است. |

---

## 6. تفاوت قابلیت داخلی، وابستگی و یکپارچه‌سازی برنامه

این تفاوت‌ها برای جلوگیری از تصمیم‌های اشتباه در توسعه مهم‌اند:

1. **Basic Setup یک بسته Extension تجمیعی است.** نصب یا واردکردن آن مجموعه‌ای از قابلیت‌ها را روشن می‌کند؛ اما تمام قابلیت‌های CodeMirror را فعال نمی‌کند.
2. **Search در حال حاضر فعال است.** وجود `searchKeymap` باعث می‌شود میان‌بر بازکردن Search Panel و فرمان‌های Search در دسترس باشند. خود پنل امکانات Replace، Regex، Match Case و Whole Word را فراهم می‌کند.
3. **Linting اکنون در سطح پایه فعال است.** حضور `lintKeymap` به‌تنهایی کافی نبود؛ Alfa-Code اکنون Parser Diagnostics و Ruleهای محلی Style را از طریق Linter Source اجرا می‌کند. پوشش Ruleها هنوز محدود و قابل گسترش است.
4. **Autocomplete پایه و منابع تکمیلی فعال‌اند.** منابع سفارشی از Language Data هر زبان به موتور موجود اضافه می‌شوند و با پیشنهادهای بومی ادغام می‌شوند؛ این قابلیت معادل LSP، تکمیل Symbolهای پروژه یا Signature Help نیست.
5. **وجود بسته در Lockfile با فعال بودن آن برابر نیست.** باید بررسی شود که Extension مربوط در آرایه `extensions` ثبت شده باشد یا در زمان اجرا توسط یک فرمان/Extension فعال شود.
6. **قابلیت‌های برنامه با CodeMirror یکی نیستند.** ذخیره‌سازی LocalStorage، Import، Reset، Live Preview و انتقال پیام‌های خطای iframe در لایه Alfa-Code انجام می‌شوند.
7. **History حافظه‌ای CodeMirror، Version History نیست.** با Reload یا بازکردن دوباره برنامه، تاریخچه Undo/Redo نباید به‌عنوان تاریخچه دائمی فرض شود.
8. **Search داخلی با Search سراسری تفاوت دارد.** هر Search Panel روی یک EditorView و سند جاری کار می‌کند؛ جست‌وجوی سه سند به هماهنگی سطح برنامه نیاز دارد.

---

## 7. اولویت‌بندی فعال‌سازی قابلیت‌های غیرفعال

اولویت‌ها بر اساس ارزش روزمره برای کاربر، میزان تکمیل کنترل‌های فعلی، ریسک از دست‌رفتن داده، پیچیدگی، سازگاری آفلاین و حفظ UI تعیین شده‌اند.

### P0 — تکمیل قابلیت‌های پایه و اتصال کنترل‌های موجود

| ترتیب | کار | وضعیت فعلی | نتیجه / اقدام |
|---:|---|---|---|
| 1 | اتصال دکمه‌های Undo و Redo | پیاده‌سازی شده | دکمه‌ها به History سند فعال متصل‌اند؛ هماهنگی Reset سه‌تب در سطح Alfa-Code انجام شده است. تأیید دستی نهایی در WO-004 باقی است. |
| 2 | تعیین رفتار History برای Import، Clear و Sync | پیاده‌سازی و تست رگرسیون انجام شده | Sync برنامه‌ای از History کاربر جدا شده و Reset/Clear All هماهنگ مدیریت می‌شوند؛ رفتار Import و Paste طبق قواعد موجود باید حفظ شود. |
| 3 | اتصال دکمه Search در Header به Search Panel | پیاده‌سازی شده | دکمه موجود پنل داخلی CodeMirror را برای سند فعال باز/بسته می‌کند؛ Search سراسری سه تب هنوز جداگانه است. |
| 4 | مستندسازی میان‌برهای فعال | مرجع منبع‌محور اضافه شده | فایل انگلیسی [CODEMIRROR-KEYBOARD-SHORTCUTS.md](CODEMIRROR-KEYBOARD-SHORTCUTS.md)؛ تأیید دستی همه ترکیب‌ها روی سیستم‌عامل‌ها هنوز ادعا نشده است. |

**معیار پذیرش P0:**
- Undo/Redo در هر سه سند مستقل عمل کند.
- با تغییر Tab، تاریخچه سند دیگر دست‌کاری نشود.
- Paste، Import، Clear، Reset و تغییر برنامه‌ای Buffer رفتار History مشخص داشته باشند.
- دکمه Search پنل داخلی را باز کند و به ایجاد UI جدید نیاز نداشته باشد.
- تمام میان‌برها در سیستم‌عامل‌های هدف بررسی شوند.

### P1 — قابلیت‌های ضروری کیفیت کد

| ترتیب | قابلیت | دلیل | راهکار پیشنهادی |
|---:|---|---|---|
| 5 | Diagnostics پایه | پیاده‌سازی اولیه انجام شده | Error Nodeهای Parser موجود برای هر سه زبان به Diagnostic محلی تبدیل می‌شوند؛ تأیید دستی UI همچنان باقی است. |
| 6 | HTML/CSS/JS Linting | مجموعه اولیه پیاده‌سازی شده | Ruleهای پایه JavaScript، CSS و HTML فعال‌اند؛ گسترش پوشش، Scope-aware unused analysis و Ruleهای بیشتر در ادامه قابل انجام است. |
| 7 | Format Document | کد خواناتر و یکدست‌تر می‌شود. | Formatter محلی مانند Prettier، با فرمان صریح و مستقل برای هر زبان. |
| 8 | Custom Snippets و Completion Sources | نسخه اولیه پیاده‌سازی شده؛ تست دستی UI باقی است. | منابع محلی HTML/CSS/JS، پیشنهادهای Browser API در JavaScript و Snippetهای دارای Tab Stop اضافه شده‌اند؛ Cross-buffer و API عمومی AlfaCode خارج از محدوده‌اند. |
| — | Comment / Uncomment | از قبل در `defaultKeymap` موجود در `basicSetup` فعال است؛ قابلیت جدیدی برای آن لازم نیست. بررسی دستی رفتار آن برای هر زبان همچنان مفید است. |

**معیار پذیرش P1:**
- خطاها با محل و نوع مشخص نمایش داده شوند و با اصلاح کد به‌روز شوند.
- اجرای Lint و Format به اینترنت وابسته نباشد.
- Format فقط با درخواست کاربر اجرا شود؛ Format خودکار روی هر تایپ در این مرحله مجاز نیست.
- خطا یا شکست Formatter نباید متن فعلی کاربر را از بین ببرد.
- Diagnostics، Preview Runtime Error و Console پیام‌های متفاوت باقی بمانند.

### P2 — بهبود تجربه ویرایش و ناوبری

| ترتیب | قابلیت | دلیل | ملاحظه |
|---:|---|---|---|
| 10 | Line Wrapping | خوانایی خطوط بلند را افزایش می‌دهد. | پیش‌فرض باید با توجه به کدنویسی و عرض پنل انتخاب شود. |
| 11 | تنظیم Tab Size و Indent Unit | کنترل سبک کدنویسی | از تنظیمات موجود برنامه استفاده شود؛ UI تازه بدون تأیید ساخته نشود. |
| 12 | Search Across Tabs | جست‌وجوی یکپارچه در پروژه سه‌سندی | نیازمند منطق سطح Alfa-Code و نمایش نتایج چندسندی است. |
| 13 | Emmet | سرعت بالاتر در نوشتن HTML/CSS | فقط در Context زبان مناسب فعال شود. |
| 14 | Read-only Mode | نمایش محتوای قفل‌شده یا خروجی تولیدشده | باید با Import، Reset و Buffer Sync سازگار باشد. |
| 15 | Vim / Emacs Keymap اختیاری | برای کاربران حرفه‌ای | حالت اختیاری باشد و رفتار پیش‌فرض را تغییر ندهد. |
| 16 | Indent Guides و Bracket Colorization | کمک به خواندن ساختارهای تو‌در‌تو | پس از بررسی خوانایی و هزینه بصری اضافه شود. |
| 17 | زبان‌های JSON و Markdown | گسترش کاربرد ویرایشگر | ابتدا زبان‌های موردنیاز واقعی محصول انتخاب شوند. |

### P3 — امکانات پیشرفته

| ترتیب | قابلیت | دلیل و وابستگی |
|---:|---|---|
| 18 | Git Diff / Merge | نیازمند مدل نسخه مبنا و تصمیم درباره منبع Diff |
| 19 | Version History | نیازمند طراحی ذخیره نسخه‌ها، بازیابی و محدودیت فضا |
| 20 | LSP و Semantic Intelligence | نیازمند تصمیم روشن برای Language Server محلی یا راهکار شبکه‌ای |
| 21 | Minimap | هزینه بصری و فضای زیاد؛ ابتدا عملکرد موبایل و سندهای بزرگ سنجیده شود. |
| 22 | Multiple Editor Panes | نیازمند تصمیم UI و مدیریت چند View |
| 23 | Collaboration | نیازمند سرور، هویت، همگام‌سازی و مدیریت تعارض |
| 24 | Debugger / Breakpoints | نیازمند محیط اجرا و Debug Adapter |

### خارج از اولویت هسته ویرایشگر

AI Assistant، اجرای Remote، همگام‌سازی ابری و سرویس‌های مبتنی بر حساب کاربری باید به‌عنوان قابلیت محصولی مستقل بررسی شوند، نه بخشی از فعال‌سازی عادی CodeMirror. این موارد می‌توانند به شبکه، مجوز دسترسی و ملاحظات حریم خصوصی نیاز داشته باشند.

---

## 8. برنامه اجرایی پیشنهادی

توسعه باید به واحدهای کوچک، قابل‌آزمون و قابل‌بازگشت تقسیم شود.

### مرحله صفر — تثبیت خط مبنا

- ساخت سه Editor را با Bufferهای جداگانه آزمایش کن.
- مسیر تغییر CodeMirror تا Textarea و سپس ذخیره‌سازی و Preview را تست کن.
- پیکربندی Search Panel و میان‌برهای فعال را با تست دستی مرورگر تأیید کن.
- تستی برای عدم تداخل History بین HTML، CSS و JavaScript ایجاد کن.
- هیچ تغییر ظاهری یا عملکردی در این مرحله انجام نشود.

### مرحله یک — Undo/Redo

- API مستقل و کوچک برای Undo، Redo، Can Undo و Can Redo تعریف کن.
- API باید از طریق Editor Manager به سند فعال دسترسی داشته باشد.
- از History خود CodeMirror استفاده شود؛ یک History Stack دوم در Alfa-Code ساخته نشود مگر ضرورت فنی ثابت شود.
- عملیات Import و Reset به‌عنوان Transactionهای قابل‌پیش‌بینی تعریف شوند.
- وضعیت دکمه‌ها به‌روزرسانی شود، بدون تغییر مکان یا ابعادشان.
- رفتار Undo/Redo بعد از تغییر Tab، Clear، Import و Reload آزمایش شود.

### مرحله دو — اتصال Search

- Search داخلی CodeMirror حفظ شود.
- دکمه موجود Header به فرمان `openSearchPanel` وصل شود.
- دکمه Search نباید Search Engine دومی بسازد.
- جایگاه و ظاهر پنل داخلی تنها در صورت نیاز و با حفظ UI موجود تغییر کند.
- میان‌برهای Find، Replace، Go to Line و Select Next Occurrence در مرورگر آزمایش شوند.
- Cross-tab Search به مرحله مستقل موکول شود.

### مرحله سه — Diagnostics و Lint

- **انجام‌شده:** Error Nodeهای Syntax Tree در HTML، CSS و JavaScript به Diagnosticهای محلی با `from`، `to`، `severity` و `message` معتبر تبدیل شده‌اند.
- **انجام‌شده:** Ruleهای اولیه Style Lint به هر سه Editor متصل شده‌اند؛ هشدارها با Severity برابر `warning` و Source مجزا نمایش داده می‌شوند.
- JavaScript: متغیر استفاده‌نشده در Declarationهای پشتیبانی‌شده، کوتیشن تک و سمی‌کالن جاافتاده؛ نام‌هایی که با `_` شروع شوند از بررسی unused مستثنا هستند.
- CSS: کوتیشن تک، Property تکراری در یک RuleSet و سمی‌کالن انتهایی جاافتاده.
- HTML: مقدار Attribute بدون کوتیشن، مقدار تک‌کوتیشن و Attribute تکراری در یک تگ.
- Lint با تأخیر ۷۵۰ میلی‌ثانیه اجرا می‌شود؛ Gutter و پنل جدیدی اضافه نشده است.
- **محدودیت:** بررسی unused فعلی Scope-aware کامل نیست و Ruleهای HTML/CSS/JS پوشش جامع استاندارد یا امنیتی ارائه نمی‌کنند.
- خطاهای Syntax، هشدارهای Lint و Runtime Preview باید از هم تفکیک بمانند.
- تست‌های Parser و Ruleها برای نمونه‌های معتبر/نامعتبر، محدوده Diagnostic، سند خالی و پاک‌شدن هشدار پس از اصلاح اضافه شده‌اند؛ تأیید دستی Tooltip و به‌روزرسانی زنده در مرورگر هنوز لازم است.

### مرحله چهار — Formatting

- **پیاده‌سازی اولیه انجام شد؛ تأیید دستی UI هنوز باقی است.**
- Formatter انتخاب‌شده **Prettier 3.10.3** است؛ نسخه و Parserهای HTML، PostCSS، Babel و ESTree در بسته محلی CodeMirror باندل می‌شوند. هیچ درخواست شبکه‌ای هنگام Format اجرا نمی‌شود و Standalone نیز همان بسته را در خود دارد.
- دکمه آیکونی **Format document** در نوار ابزار فعلی، پس از Search قرار دارد. اجرای Format فقط با کلیک کاربر و فقط روی تب فعال انجام می‌شود؛ روی تایپ، ذخیره، Paste یا تعویض تب اجرا نمی‌شود.
- تنظیمات پایه: تورفتگی دو فاصله، عرض هدف ۸۰ ستون، کوتیشن دوتایی، سمی‌کالن و trailing comma؛ Prettier ممکن است فاصله‌گذاری و شکست خطوط را مطابق Parser تغییر دهد.
- خروجی ابتدا کامل محاسبه می‌شود؛ تنها پس از موفقیت Parser، یک تغییر سندی واحد اعمال می‌شود. شکست Format متن اصلی را تغییر نمی‌دهد و پیام خطای انگلیسی نمایش داده می‌شود.
- تغییر در یک تراکنش مستقل History ثبت می‌شود تا با یک Undo برگردد. Cursor و Selection از طریق Change Mapping به بازه جدید منتقل می‌شوند؛ موقعیت‌های داخل بازه‌ای که Formatter بازنویسی کرده ممکن است به مرز نزدیک آن بازه منتقل شوند.
- تست‌های خودکار HTML/CSS/JS، جداسازی سند فعال، Undo یک‌مرحله‌ای، حالت بدون تغییر و ایمنی در برابر خطای Parser در CI موفق شده‌اند. بررسی دستی دکمه، Preview، Undo و عدم تغییر دو تب غیرفعال هنوز لازم است.

### مرحله پنج — Completion و Snippets

- **پیاده‌سازی اولیه انجام شده؛ تأیید دستی در مرورگر/سیستم کاربر به دلیل در دسترس نبودن محیط تست به تعویق افتاده است.**
- منابع تکمیلی در ماژول‌های جداگانه HTML، CSS و JavaScript ثبت شده‌اند و به Language Data همان زبان اضافه می‌شوند؛ موتور و Popup موجود `basicSetup` حفظ شده‌اند.
- HTML: Snippetهای `html5`، `form`، `button`، `image`، `link-css` و `script-js`.
- CSS: Snippetهای `flex-center`، `grid-auto`، `media`، `transition` و `visually-hidden`.
- JavaScript: Snippetهای `dom-ready`، `event-listener`، `query-selector`، `fetch-json` و `try-catch`.
- Browser API Completion برای گیرنده‌های شناخته‌شده `window`، `document`، `navigator`، `console`، `localStorage`، `sessionStorage`، `location`، `history` و `performance` ارائه می‌شود؛ منبع فقط در Context مناسب JavaScript فعال است و در String/Comment پیشنهاد نمی‌دهد.
- پیشنهادهای بومی HTML/CSS/JavaScript حفظ و با منابع تکمیلی ترکیب می‌شوند؛ منبع جدید جایگزین Completion بومی نشده است.
- پس از پذیرفتن Snippet با Enter، کلیدهای Tab و Shift+Tab برای حرکت بین Placeholderها و Escape برای خروج از حالت Snippet به کار می‌روند. این Keymap فقط هنگام فعال بودن Snippet دارای Tab Stop اضافه می‌شود.
- تست خودکار منبع‌ها، Context، گزینه‌ها، Metadata، ادغام با Language Data و حرکت بین Tab Stopها اضافه شده است؛ بررسی واقعی Popup و رفتار کلیدها در مرورگر هنوز لازم است.
- Cross-buffer Symbol Completion، Emmet، LSP، Signature Help و API عمومی اختصاصی AlfaCode همچنان خارج از این مرحله‌اند.

### مرحله شش — تنظیمات و امکانات پیشرفته

- Line Wrapping، Tab Size، Indent Unit و Theme را به‌صورت Extension قابل پیکربندی طراحی کن.
- برای تغییر تنظیمات پویا از الگوی مناسب CodeMirror مانند Compartment استفاده شود.
- تنظیمات در لایه برنامه ذخیره شوند، نه در کد ثابت هر Editor.
- سپس Emmet، Read-only، Keymapهای اختیاری و ابزارهای بصری ارزیابی شوند.

---

### مرحله شش — تنظیمات Editor (WO-010)

- **پیاده‌سازی اولیه انجام شده؛ تأیید دستی UI و نسخه Standalone در Verification باقی است.**
- Line Wrapping، Tab Size، Indent Unit و Theme به‌صورت تنظیمات سراسری و مشترک بین HTML/CSS/JavaScript پیاده‌سازی شده‌اند.
- تنظیمات با CodeMirror Compartments اعمال و در لایه برنامه ذخیره می‌شوند؛ تغییر آن‌ها نباید متن سند را بازنویسی کند.
- تست خودکار، Build ماژولار و Standalone و CI موفق شده‌اند؛ تأیید دستی واقعی هنوز انجام نشده است.

### مرحله هفت — Emmet (WO-011)

- **پیاده‌سازی اولیه انجام شده؛ تأیید دستی مرورگر و Standalone در Verification باقی است.** Emmet با افزونه CodeMirror 6 و به‌صورت محلی Bundle شده است.
- گسترش فقط با میان‌بر `Mod+Alt+E` و در Context مجاز HTML/CSS اجرا می‌شود؛ هنگام تایپ متن را خودکار تغییر نمی‌دهد.
- کلیدهای Tab و Shift+Tab برای رفتار فعلی و Placeholderهای Snippet محفوظ مانده‌اند؛ Emmet از Tab keymap داخلی خود استفاده نمی‌کند.
- Emmet در JavaScript فعال نمی‌شود؛ هیچ پنل یا کنترل بصری جدیدی اضافه نمی‌شود.
- وابستگی‌ها باید محلی Bundle شوند تا نسخه Standalone بدون اینترنت کار کند.
- تست خودکار و CI موفق شده‌اند؛ بررسی دستی UI و Standalone هنوز لازم است. پس از تأیید دستی، Read-only Mode و Keymapهای اختیاری می‌توانند به‌عنوان مراحل مستقل ارزیابی شوند.

## 9. الزامات فنی و تست برای هر قابلیت

هر قابلیت جدید باید این موارد را رعایت کند:

### 9.1 معماری و ماژول‌بندی

- منطق Extension در ماژول مستقل قرار گیرد.
- پیکربندی هر زبان از پیکربندی مشترک جدا باشد.
- Editor Manager فقط API سطح بالا و مدیریت نمونه‌ها را بر عهده داشته باشد.
- رویدادهای DOM و منطق برنامه‌ای در لایه Action باقی بمانند.
- هیچ قابلیت تازه‌ای باعث ایجاد حلقه Sync بین EditorView و Textarea نشود.

### 9.2 پایداری Buffer و History

- متن کاربر در هیچ وضعیت شکست از بین نرود.
- عملیات برنامه‌ای با تایپ واقعی کاربر اشتباه گرفته نشود.
- Undo/Redo در سندهای مختلف از هم جدا بمانند.
- Import و Reset یک رفتار واحد و مستند داشته باشند.
- Buffer ذخیره‌شده در LocalStorage و Buffer داخل CodeMirror پس از عملیات یکسان باشند.

### 9.3 عملکرد و امنیت

- سندهای بزرگ از نظر حافظه، زمان پاسخ و Scroll آزمایش شوند.
- Linter و Formatter در Thread اصلی باعث قفل‌شدن طولانی Editor نشوند.
- کد کاربر برای Lint یا Format به سرویس خارجی فرستاده نشود، مگر اینکه کاربر صریحاً چنین قابلیتی را انتخاب کند.
- هیچ افزونه‌ای مجوزهای iframe یا امنیت Preview را بدون بررسی جداگانه تغییر ندهد.
- افزونه‌های سنگین یا کم‌نگهداری بدون ارزیابی وارد پروژه نشوند.

### 9.4 Build و تست

برای هر واحد تغییر:

1. تست‌های واحد یا Action مربوط به قابلیت اضافه شوند.
2. `npm test` اجرا شود.
3. `node scripts/build.mjs --once` اجرا شود.
4. هر دو خروجی Modular و Standalone بررسی شوند.
5. نبود وابستگی CDN برای CodeMirror در نسخه Standalone تأیید شود.
6. تست مرورگر برای قابلیت‌های تعاملی جداگانه ثبت شود.
7. نتیجه تست خودکار و تست دستی با هم اشتباه نشوند.
8. تغییر تکمیل‌شده Commit شود و CI همان Commit بررسی شود.

---

## 10. مواردی که نباید به‌اشتباه قابلیت CodeMirror محسوب شوند

| مورد | مالک واقعی قابلیت |
|---|---|
| ذخیره خودکار متن | Alfa-Code و LocalStorage |
| بازیابی آخرین Bufferها | Alfa-Code |
| Import فایل HTML | Actionهای فایل و برنامه |
| تقسیم سند HTML به HTML/CSS/JS | منطق Import در Alfa-Code |
| اجرای کد و Live Preview | Preview iframe و منطق برنامه |
| گزارش خطاهای Runtime | ارتباط iframe و برنامه |
| دانلود خروجی | Action فایل/پروژه |
| Reset برنامه | منطق پروژه |
| تاریخچه دائمی نسخه‌های سند | زیرساخت ذخیره‌سازی برنامه |
| Sync پروژه با Git | لایه Git یا سرویس مربوط |
| اجرای Remote | سرویس اجرای جداگانه |

این قابلیت‌ها ممکن است با CodeMirror تعامل داشته باشند، اما خود CodeMirror مسئول پیاده‌سازی آن‌ها نیست.

---

## 11. منابع فنی

منابع زیر برای تعریف دقیق قابلیت‌ها و رفتار Extensionها استفاده شده‌اند. در زمان پیاده‌سازی، مستندات و نسخه واقعی بسته‌های قفل‌شده در Lockfile باید دوباره بررسی شوند.

- [CodeMirror Reference Manual](https://codemirror.net/docs/ref/) — API و Extensionهای رسمی
- [CodeMirror Basic Setup Source](https://github.com/codemirror/basic-setup/blob/main/src/codemirror.ts) — فهرست واقعی Extensionهای Basic Setup
- [CodeMirror Core Extensions](https://codemirror.net/docs/extensions/) — قابلیت‌های پایه و قابل‌افزودن
- [CodeMirror Search Keymap Reference](https://codemirror.net/docs/ref/#search.searchKeymap) — میان‌برهای جست‌وجو و ناوبری
- [CodeMirror Lint Example](https://codemirror.net/examples/lint/) — تفاوت Lint Infrastructure با Linter Source
- [CodeMirror Read-only Example](https://codemirror.net/examples/readonly/) — تفاوت `readOnly` و `editable`
- [CodeMirror System Guide](https://codemirror.net/docs/guide/) — ساختار State، View، Extension و Theme

---

## 12. جمع‌بندی و تصمیم پیشنهادی

CodeMirror 6 در Alfa-Code صرفاً یک Textarea پیشرفته نیست؛ بخش قابل‌توجهی از قابلیت‌های استاندارد یک ویرایشگر کد از طریق Basic Setup همین حالا فعال است. مواردی مثل History، میان‌برهای Undo/Redo، Find/Replace، Go to Line، Multiple Selections، انتخاب رخدادهای بعدی، Folding، Bracket Matching، Auto Closing و Autocomplete پایه در پیکربندی جاری وجود دارند.

بنابراین **نباید برای فعال‌سازی دوباره Find/Replace، Go to Line یا History Engine هزینه توسعه تکراری صرف شود.** کار درست این است که اتصال کنترل‌های موجود تکمیل و قابلیت‌های از قبل فعال مستند و تست شوند.

بزرگ‌ترین شکاف‌های واقعی در این مرحله عبارت‌اند از:

1. اتصال دکمه‌های Undo/Redo، هماهنگی Reset سه‌تب و اتصال Search انجام شده‌اند؛ تأیید دستی نهایی Undo/Redo در WO-004 باقی است.
2. مرجع میان‌برهای فعال به‌صورت منبع‌محور در `CODEMIRROR-KEYBOARD-SHORTCUTS.md` ثبت شده است؛ بررسی دستی روی سیستم‌عامل‌ها جدا از تأیید سورس است.
3. Syntax Diagnostics و مجموعه اولیه Style Lint برای هر سه زبان پیاده‌سازی شده‌اند؛ شکاف بعدی، گسترش دقیق Ruleها و تکمیل بررسی Scope-aware است.
4. پس از تثبیت Diagnostics/Lint، Format Document به‌صورت صریح و آفلاین اجرا شود.
5. Completion و Snippetهای اختصاصی در نسخه اولیه پیاده‌سازی شده‌اند؛ پس از دسترسی به محیط واقعی، Popup و Tab Stopها دستی بررسی شوند.
6. تنظیمات Editor و قابلیت‌های پیشرفته در مراحل بعدی قرار دارند.

**پیشنهاد نهایی:** P0 از نظر پیاده‌سازی عمدتاً انجام شده و مرجع میان‌برها ثبت شده است؛ Syntax Diagnostics، Style Lint، Format Document و Completion/Snippets نسخه اولیه پیاده‌سازی شده‌اند. WO-004 تا WO-009 تا زمان بررسی دستی واقعی در Verification باقی می‌مانند. مرحله تنظیمات Editor در WO-010 پیاده‌سازی شده و تأیید دستی آن در Verification باقی است؛ گام بعدی نقشه‌راه Emmet برای HTML/CSS در WO-011 است، بدون تغییر UI یا رفتار موجود مگر در محدوده تأییدشده.


## 13. مرجع میان‌برهای صفحه‌کلید

فهرست انگلیسی میان‌برهایی که از Keymapهای فعال پروژه تأیید شده‌اند در [CODEMIRROR-KEYBOARD-SHORTCUTS.md](CODEMIRROR-KEYBOARD-SHORTCUTS.md) نگهداری می‌شود. این فهرست بر اساس `basicSetup` و Keymapهای فعال Search، History و Folding تهیه شده است. ترکیب‌های منبع‌تأییدشده را نباید با تست دستی روی تمام مرورگرها، سیستم‌عامل‌ها و صفحه‌کلیدهای موبایل یکسان دانست.
